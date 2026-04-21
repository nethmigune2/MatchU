// Run this once to make a user admin:
// node make-admin.js your@email.com

const mongoose = require('mongoose');
require('dotenv').config();

const email = process.argv[2];
if (!email) { console.error('Usage: node make-admin.js <email>'); process.exit(1); }

mongoose.connect(process.env.MONGO_URI).then(async () => {
  const User = require('./models/User');
  const user = await User.findOneAndUpdate(
    { email },
    { isAdmin: true },
    { new: true }
  );
  if (!user) { console.error(`No user found with email: ${email}`); }
  else { console.log(`✅ ${user.name} (${user.email}) is now an admin`); }
  process.exit(0);
});
