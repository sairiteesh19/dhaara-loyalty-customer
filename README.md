# Dhaara Garments — Customer Loyalty Website

This is the **customer-only** Version 1 prototype.

## What is included

- First-time mobile number login
- Fixed demo OTP: `2580`
- Persistent login using browser localStorage
- Digital FREE SHIRT ticket with 5 rounds
- Bill number verification
- Bill format validation: `DG-12345`
- One bill can only be used once
- Progress notifications after each round
- Special 4/5 "one more visit" message
- 5/5 reward unlocked screen
- Shirt photo upload before starting a new ticket
- Responsive mobile-friendly UI
- No admin portal inside this project
- No Firebase/SMS dependency yet

## Run in VS Code

Open this folder in VS Code, then:

```bash
npm install
npm run dev
```

Open the local URL shown by Vite, normally:

`http://localhost:5173`

## Demo

Use any 10-digit Indian mobile number.

Demo OTP:

`2580`

For bill verification in this prototype, use values like:

- `DG-10001`
- `DG-10002`
- `DG-10003`

The same bill cannot be used twice.

## Important

This is a **prototype/demo**, not production authentication.

The fixed OTP is intentionally used to avoid SMS costs while testing the idea. Later, real Firebase Phone Authentication can replace the fixed OTP without changing the overall customer journey.

The current bill validation is a demo rule (DG + digits). In the production version, bill numbers should be loaded/managed from the separate admin portal and verified against Firestore.

## Next project

The admin website will be a separate project and separate deployment. It will not be merged into this customer app.
