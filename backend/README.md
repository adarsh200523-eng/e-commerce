# Backend administration

## Create or reset an admin account

From the `backend` directory, run:

```sh
npm run admin:setup
```

The command uses `MONGO_URI` from `backend/.env`, asks for an email and name,
and prompts for a new password without echoing it to the terminal. It creates
the account if it does not exist, or resets its password and role if it does.
The password must be at least 12 characters. Confirm the displayed database
name before proceeding, and make sure `MONGO_URI` points to the intended
database.
