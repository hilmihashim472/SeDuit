create table users (
  id            bigint generated always as identity primary key,
  username      text not null unique,
  password_hash text not null,
  currency      text not null default 'RM',
  month_limit   bigint not null default 0 check (month_limit >= 0),   -- in sen, 0 means no limit
  created_at    timestamptz not null default now()
);

create table sessions (
  token_hash bytea primary key,          -- SHA-256 of the cookie, so a leaked table signs nobody in
  user_id    bigint not null references users on delete cascade,
  expires_at timestamptz not null
);
create index on sessions (user_id);

create table records (
  user_id  bigint not null references users on delete cascade,
  id       text not null,
  type     text not null check (type in ('in', 'out')),
  amount   bigint not null check (amount > 0),   -- in sen
  category text not null,
  kind     text not null check (kind in ('cash', 'online', 'debit', 'credit')),
  party    text not null default '',
  note     text not null default '',
  at       timestamp not null,                   -- the clock time the person saw, so no time zone
  made     bigint not null,                      -- when it was written down, in ms. Orders records with the same time
  primary key (user_id, id)
);
create index on records (user_id, at desc);

create table commitments (
  user_id  bigint not null references users on delete cascade,
  id       text not null,
  name     text not null,
  amount   bigint not null check (amount > 0),
  day      smallint not null check (day between 1 and 31),
  start    text not null check (start ~ '^\d{4}-\d\d$'),   -- first month
  "end"    date,                                           -- null means no end date
  category text not null,
  kind     text not null check (kind in ('cash', 'online', 'debit', 'credit')),
  note     text not null default '',
  made     bigint not null,
  primary key (user_id, id)
);
