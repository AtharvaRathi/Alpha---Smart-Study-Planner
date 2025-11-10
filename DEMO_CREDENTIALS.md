# Demo Account Credentials

## Login Information

**Email:** `demo@example.com`  
**Password:** `password123`

## How to Create Demo Data

If the demo account doesn't exist, you can seed the database by running:

```bash
cd server
npm run seed
```

This will create:
- A demo user with the credentials above
- Sample subjects (Mathematics, Physics, Chemistry, Biology, Computer Science)
- Sample tasks
- Sample study sessions
- Sample notes

## Registration Requirements

When registering a new account, your password must meet these requirements:
- At least 8 characters long
- Contains at least one uppercase letter (A-Z)
- Contains at least one lowercase letter (a-z)
- Contains at least one number (0-9)

Example valid passwords:
- `Password123`
- `MyPass123`
- `SecurePass1`


