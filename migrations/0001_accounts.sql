-- Accounts, sessions, saved years and shared stories.

create table users (
  id text primary key,
  email text not null unique,
  password_hash text not null,
  created_at text not null
);

-- Only a hash of the session is kept, so a copy of this table can't be used to sign in.
create table sessions (
  token_hash text primary key,
  user_id text not null references users (id) on delete cascade,
  expires_at text not null
);
create index sessions_by_user on sessions (user_id);

-- One saved year per account.
create table saved_years (
  user_id text primary key references users (id) on delete cascade,
  state text not null,
  saved_at text not null
);

-- At most one public story per account. Its id is the secret part of the link.
create table shared_stories (
  id text primary key,
  user_id text not null unique references users (id) on delete cascade,
  year integer not null,
  story text not null,
  shared_at text not null
);
