import "dotenv/config";
import connectDB from "./config/database.js";
import User from "./models/User.js";

const testPasswordHash = async () => {
  try {
    await connectDB();

    const email = `test${Date.now()}@example.com`;

    const user = await User.create({
      name: "Test User",
      email,
      password: "Test@12345",
      role: "customer"
    });

    console.log("User created:", Boolean(user._id));

    const savedUser = await User.findOne({ email })
      .select("+password");

    console.log(
      "Password is hashed:",
      savedUser.password !== "Test@12345"
    );

    const correctPassword =
      await savedUser.comparePassword("Test@12345");

    const wrongPassword =
      await savedUser.comparePassword("Wrong@12345");

    console.log("Correct password:", correctPassword);
    console.log("Wrong password:", wrongPassword);

  } catch (error) {
    console.error("Test failed:", error.message);
  } finally {
    process.exit();
  }
};

testPasswordHash();