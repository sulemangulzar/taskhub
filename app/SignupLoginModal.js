const handleSignup = async (e) => {
  e.preventDefault();
  const res = await fetch("/api/signup", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password }),
  });
  const data = await res.json();
  setMessage(data.message);
  if (res.ok) setIsSignup(false);
};

const handleLogin = async (e) => {
  e.preventDefault();
  const res = await fetch("/api/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  setMessage(data.message);
  if (res.ok) {
    setUser(data.user);
    onClose();
  }
};
