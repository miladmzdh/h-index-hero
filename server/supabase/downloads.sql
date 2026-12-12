-- One owner-only reading per hour. This request is for public release
-- metadata from GitHub and never contains a player's request or address.
create schema hih_github;
revoke all on schema hih_github from public, anon, authenticated, service_role;
create extension http with schema hih_github;
revoke execute on all functions in schema hih_github from public, anon, authenticated, service_role;
create extension pg_cron;

create table hih_arcade.downloads(
  day_utc date primary key,
  total bigint not null check (total >= 0),
  checked_at timestamptz not null
);
alter table hih_arcade.downloads enable row level security;
revoke all on hih_arcade.downloads from public, anon, authenticated, service_role, hih_arcade_writer;

-- Sum all versions so a new ZIP never resets the download count. An empty,
-- incomplete or unexpected response leaves the last good reading intact.
create function hih_github.refresh_downloads()
returns bigint language plpgsql volatile security invoker set search_path = ''
as $sync$
declare
  response hih_github.http_response;
  releases jsonb;
  page_num integer := 1;
  file_count integer := 0;
  n integer;
  page_sum bigint;
  downloads bigint := 0;
  observed timestamptz;
begin
  loop
    select * into response from hih_github.http(('GET',
      'https://api.github.com/repos/miladmzdh/h-index-hero/releases?per_page=100&page='||page_num,
      array[hih_github.http_header('User-Agent','H-Index-Hero-dashboard'),
            hih_github.http_header('Accept','application/vnd.github+json')],
      null,null)::hih_github.http_request);
    if response.status is distinct from 200 then
      raise exception 'GitHub release metadata unavailable (%)',response.status;
    end if;
    releases := response.content::jsonb;
    select count(*), coalesce(sum((asset->>'download_count')::bigint),0)
      into n,page_sum
      from jsonb_array_elements(releases) r
      cross join lateral jsonb_array_elements(r->'assets') asset
      where r->>'draft'='false' and r->>'prerelease'='false'
        and asset->>'name'='h-index-hero-offline.zip' and asset->>'state'='uploaded'
        and jsonb_typeof(asset->'download_count')='number';
    file_count := file_count+n;
    downloads := downloads+page_sum;
    exit when jsonb_array_length(releases)<100;
    if page_num>=10 then raise exception 'Check release pagination'; end if;
    page_num := page_num+1;
  end loop;
  if file_count=0 or downloads < (select max(total) from hih_arcade.downloads) then
    raise exception 'Unexpected GitHub count. Keeping the last successful reading.';
  end if;
  observed := clock_timestamp();
  insert into hih_arcade.downloads as d(day_utc,total,checked_at)
    values ((observed at time zone 'UTC')::date,downloads,observed)
  on conflict(day_utc) do update set total=excluded.total,checked_at=excluded.checked_at
    where excluded.total >= d.total;
  return downloads;
end;
$sync$;
revoke all on function hih_github.refresh_downloads() from public, anon, authenticated, service_role;
select cron.schedule('hih-public-zip-count','57 * * * *','select hih_github.refresh_downloads()');
select hih_github.refresh_downloads();

-- Even a later grant cannot give browser roles access to the download table.
create policy downloads_deny_browser on hih_arcade.downloads as restrictive
  for all to anon, authenticated using (false) with check (false);
