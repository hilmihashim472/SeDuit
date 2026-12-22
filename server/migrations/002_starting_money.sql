alter table users add column start_money bigint not null default 0 check (start_money >= 0);   -- in sen, what there was before the first record
