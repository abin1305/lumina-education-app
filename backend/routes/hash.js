import * as bcrypt from "bcryptjs";

const password = "1234";

bcrypt.hash(password, 10).then(hash => {
  console.log("NEW HASH:", hash);
});
