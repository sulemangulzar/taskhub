import connectToDB from "../../../lib/mongodb";
export async function GET(req) {
  try {
    await connectToDB(); // try connecting
    return new Response(JSON.stringify({ message: "MongoDB is connected ✅" }), { status: 200 });
  } catch (err) {
    return new Response(JSON.stringify({ message: "MongoDB connection failed ❌", error: err.message }), { status: 500 });
  }
}