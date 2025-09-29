export async function fetchDefects() {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/defects`);
  if (!res.ok) throw new Error("Erreur lors de la récupération des défauts");
  return res.json();
}

export async function addDefect(defect: { type: string; position: string }) {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/defects`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(defect),
  });
  if (!res.ok) throw new Error("Erreur lors de l'ajout du défaut");
  return res.json();
}
