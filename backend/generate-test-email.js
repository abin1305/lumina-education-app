import nodemailer from 'nodemailer';

nodemailer.createTestAccount((err, account) => {
  if (err) {
    console.error('Failed to create a testing account:', err.message);
    return;
  }

  console.log('Add these lines to your .env file:');
  console.log('EMAIL_HOST=smtp.ethereal.email');
  console.log('EMAIL_PORT=587');
  console.log('EMAIL_USER=' + account.user);
  console.log('EMAIL_PASS=' + account.pass);
  console.log('');
  console.log('Test email URL:', nodemailer.getTestMessageUrl(account));
});