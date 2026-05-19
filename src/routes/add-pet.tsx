import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useAppState } from "@/context/app-state";
import { ArrowRight, X } from "lucide-react";

export const Route = createFileRoute("/add-pet")({
  component: AddPetPage,
});

function AddPetPage() {
  const { user, addPet } = useAppState();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [type, setType] = useState("");
  const [breed, setBreed] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [weight, setWeight] = useState("");
  const [color, setColor] = useState("");
  const [medicalHistory, setMedicalHistory] = useState("");
  const [vaccinated, setVaccinated] = useState(false);
  const [allergies, setAllergies] = useState("");
  const [conditions, setConditions] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  if (!user) {
    // not logged in – redirect to login
    navigate({ to: "/login" });
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError("");
    
    try {
      await addPet({
        name,
        type,
        breed,
        age: Number(age),
        gender,
        weight: weight || undefined,
        color: color || undefined,
        medicalHistory: medicalHistory || undefined,
        vaccinationStatus: vaccinated,
        allergies: allergies || undefined,
        existingConditions: conditions || undefined,
        imageUrl: image ? URL.createObjectURL(image) : undefined,
      });
      // after saving, go to dashboard
      navigate({ to: "/customer" });
    } catch (err: any) {
      setError(err.message || "Failed to save pet details");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSkip = () => {
    // Navigate to the customer's main dashboard after skipping pet addition
    navigate({ to: "/customer" });
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-6 py-12">
      <div className="w-full max-w-2xl rounded-3xl border border-border bg-card p-8 shadow-card">
        <h1 className="font-display text-2xl font-bold mb-4">Add Your Pet</h1>
        
        {error && (
          <div className="mb-4 rounded-xl bg-red-500/10 p-4 text-sm font-medium text-red-500 border border-red-500/20">
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold uppercase text-muted-foreground mb-1">Pet Name *</label>
              <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Buddy" className="w-full rounded-xl border border-border bg-background/50 px-4 py-3.5 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-muted-foreground mb-1">Pet Type *</label>
              <select required value={type} onChange={(e) => setType(e.target.value)} className="w-full rounded-xl border border-border bg-background/50 px-4 py-3.5 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary">
                <option value="" disabled>Select type</option>
                <option value="Dog">Dog</option>
                <option value="Cat">Cat</option>
                <option value="Bird">Bird</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold uppercase text-muted-foreground mb-1">Breed *</label>
              <select required value={breed} onChange={(e) => setBreed(e.target.value)} className="w-full rounded-xl border border-border bg-background/50 px-4 py-3.5 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary">
                <option value="" disabled>Select breed</option>
                {type === "Dog" && ["Labrador Retriever","German Shepherd","Golden Retriever","Pug","Beagle","Rottweiler","Doberman","Siberian Husky","Shih Tzu","Dachshund","Indie (Indian Pariah Dog) 🐾"].map(b => <option key={b} value={b}>{b}</option>)}
                {type === "Cat" && ["Persian Cat","Siamese Cat","Maine Coon","British Shorthair","Ragdoll","Bengal Cat","Sphynx (Hairless)","Abyssinian","Indie/Street Cat 🐾"].map(b => <option key={b} value={b}>{b}</option>)}
                {type === "Bird" && ["Parrot","Budgerigar (Budgie)","Cockatiel","Lovebirds","Macaw","Canary","Finch","African Grey Parrot"].map(b => <option key={b} value={b}>{b}</option>)}
                {type === "Other" && ["Rabbit","Hamster","Guinea Pig","Turtle","Fish","Reptiles (Lizard, Snake)"].map(b => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-muted-foreground mb-1">Age *</label>
              <input required type="number" min="0" value={age} onChange={(e) => setAge(e.target.value)} placeholder="3" className="w-full rounded-xl border border-border bg-background/50 px-4 py-3.5 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary" />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold uppercase text-muted-foreground mb-1">Gender *</label>
              <div className="flex items-center space-x-4">
                <label className="inline-flex items-center"><input type="radio" name="gender" value="Male" checked={gender === "Male"} onChange={() => setGender("Male")} /> <span className="ml-1 text-sm">Male</span></label>
                <label className="inline-flex items-center"><input type="radio" name="gender" value="Female" checked={gender === "Female"} onChange={() => setGender("Female")} /> <span className="ml-1 text-sm">Female</span></label>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-muted-foreground mb-1">Weight (kg)</label>
              <input type="text" value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="12" className="w-full rounded-xl border border-border bg-background/50 px-4 py-3.5 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-muted-foreground mb-1">Color</label>
            <input type="text" value={color} onChange={(e) => setColor(e.target.value)} placeholder="Brown" className="w-full rounded-xl border border-border bg-background/50 px-4 py-3.5 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary" />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-muted-foreground mb-1">Medical History</label>
            <textarea value={medicalHistory} onChange={(e) => setMedicalHistory(e.target.value)} placeholder="Any pre‑existing conditions..." className="w-full rounded-xl border border-border bg-background/50 px-4 py-3.5 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary" rows={3} />
          </div>
          <div className="flex items-center space-x-4">
            <label className="inline-flex items-center"><input type="checkbox" checked={vaccinated} onChange={(e) => setVaccinated(e.target.checked)} /> <span className="ml-1 text-sm">Vaccination Status (Yes)</span></label>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-muted-foreground mb-1">Allergies</label>
            <input type="text" value={allergies} onChange={(e) => setAllergies(e.target.value)} placeholder="e.g. Pollen" className="w-full rounded-xl border border-border bg-background/50 px-4 py-3.5 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary" />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-muted-foreground mb-1">Existing Conditions</label>
            <input type="text" value={conditions} onChange={(e) => setConditions(e.target.value)} placeholder="e.g. Diabetes" className="w-full rounded-xl border border-border bg-background/50 px-4 py-3.5 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary" />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-muted-foreground mb-1">Pet Image (optional)</label>
            <input type="file" accept="image/*" onChange={(e) => setImage(e.target.files?.[0] || null)} className="file:rounded-xl file:border file:border-border file:bg-background/50 file:px-4 file:py-2 file:text-sm" />
          </div>
          <div className="flex items-center gap-4 mt-6">
            <button type="submit" disabled={isSaving} className="group flex items-center gap-2 rounded-xl gradient-primary py-2 px-4 font-semibold text-primary-foreground shadow-elegant transition hover:scale-[1.02] disabled:opacity-70">
              {isSaving ? "Saving..." : "Save Pet"} {!isSaving && <ArrowRight className="h-4 w-4" />}
            </button>
              <button type="button" onClick={handleSkip} className="rounded-xl border border-border bg-background/50 py-2 px-4 text-sm font-medium text-muted-foreground hover:bg-card">
                Skip for now
              </button>
          </div>
        </form>
        <p className="mt-4 text-sm text-muted-foreground">
          Already have a pet added? <Link to="/customer" className="font-medium text-primary hover:underline">Go to Dashboard</Link>
        </p>
      </div>
    </div>
  );
}
