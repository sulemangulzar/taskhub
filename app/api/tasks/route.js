import connectToDB from "@/lib/mongodb";
import Task from "@/models/Task";

export async function GET(req) {
  await connectToDB();
  const { searchParams } = new URL(req.url);
  const email = searchParams.get("email");

  const tasks = await Task.find({ userEmail: email });
  return new Response(JSON.stringify(tasks), { status: 200 });
}

export async function POST(req) {
  await connectToDB();
  const { userEmail, title, priority, due } = await req.json();

  const newTask = await Task.create({
    userEmail,
    title,
    priority,
    due,
    createdDate: new Date().toISOString().split("T")[0]
  });

  return new Response(JSON.stringify(newTask), { status: 200 });
}

export async function PATCH(req) {
  await connectToDB();
  const { id, updates } = await req.json();

  const updatedTask = await Task.findByIdAndUpdate(id, updates, { new: true });
  return new Response(JSON.stringify(updatedTask), { status: 200 });
}

export async function DELETE(req) {
  await connectToDB();
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");

  await Task.findByIdAndDelete(id);
  return new Response(JSON.stringify({ message: "Task deleted" }), { status: 200 });
}
