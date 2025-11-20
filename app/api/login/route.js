import connectToDB from "@/lib/mongodb";
import User from "@/models/User";
import bcrypt from "bcryptjs";

export async function POST(req) {
  await connectToDB();
  const { email, password } = await req.json();

  const user = await User.findOne({ email });
  if (!user) return new Response(JSON.stringify({ message: "Invalid credentials" }), { status: 401 });

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return new Response(JSON.stringify({ message: "Invalid credentials" }), { status: 401 });

  return new Response(JSON.stringify({ message: "Login successful", user: { name: user.name, email: user.email } }), { status: 200 });
}
