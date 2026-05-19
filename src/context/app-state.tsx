import { createContext, useContext, useState, useEffect, useMemo, type ReactNode } from "react";
import { auth, db } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { 
  doc, 
  getDoc, 
  collection, 
  addDoc, 
  query, 
  where, 
  onSnapshot, 
  Timestamp 
} from "firebase/firestore";

export type Role = "admin" | "doctor" | "customer";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar?: string;
}

export interface Doctor {
  id: string;
  name: string;
  email: string;
  phone?: string;
  specialty: string;
  experience: number;
  qualification: string;
  clinicName: string;
  location: string;
  avatar: string;
  about?: string;
  isAvailable: boolean;
  isEmergencyAvailable: boolean;
  rating: number;
  reviews: number;
  fee: number;
}

export interface Slot {
  id: string;
  doctorId: string;
  date: string; // YYYY-MM-DD
  slots: string[]; // ["10:00 AM", "10:30 AM", ...]
}

export interface Appointment {
  id: string;
  doctorId: string;
  customerId: string;
  petId: string;
  petName: string;
  petType: string;
  doctorName: string;
  date: string;
  time: string;
  type: "normal" | "emergency";
  status: "pending" | "confirmed" | "completed" | "cancelled";
  notes?: string;
  createdAt: Date;
}

export interface Pet {
  id: string;
  ownerId: string;
  name: string;
  type: string;
  breed: string;
  age: number;
  gender: string;
  weight?: string;
  color?: string;
  medicalHistory?: string;
  vaccinationStatus: boolean;
  allergies?: string;
  existingConditions?: string;
  imageUrl?: string;
  createdAt: Date;
}

interface AppStateValue {
  user: User | null;
  isAuthLoading: boolean;
  setUser: (u: User | null) => void;
  doctors: Doctor[];
  toggleEmergency: (doctorId: string) => Promise<void>;
  appointments: Appointment[];
  addAppointment: (a: Omit<Appointment, "id" | "customerId" | "createdAt">) => Promise<void>;
  updateAppointmentStatus: (id: string, status: Appointment["status"]) => Promise<void>;
  pets: Pet[];
  addPet: (p: Omit<Pet, "id" | "ownerId" | "createdAt">) => Promise<void>;
  slots: Slot[];
  updateSlots: (doctorId: string, date: string, times: string[]) => Promise<void>;
}

const AppStateContext = createContext<AppStateValue | null>(null);

const seedDoctors: Doctor[] = [
  { 
    id: "d1", 
    name: "Dr. Maya Okafor", 
    email: "maya@petwet.com",
    specialty: "Internal Medicine", 
    rating: 4.9, 
    reviews: 218, 
    experience: 12, 
    qualification: "BVSc & AH",
    clinicName: "Northside Vet Clinic", 
    location: "Bangalore",
    avatar: "🧑🏽‍⚕️", 
    isAvailable: true,
    isEmergencyAvailable: true, 
    fee: 65 
  },
  { 
    id: "d2", 
    name: "Dr. Jonas Lindqvist", 
    email: "jonas@petwet.com",
    specialty: "Surgery & Orthopedics", 
    rating: 4.8, 
    reviews: 174, 
    experience: 9, 
    qualification: "DVM, PhD",
    clinicName: "Pawsome Care Center", 
    location: "Bangalore",
    avatar: "👨‍⚕️", 
    isAvailable: true,
    isEmergencyAvailable: false, 
    fee: 90 
  },
];

const seedAppointments: Appointment[] = [
  { 
    id: "a1", 
    doctorId: "d1",
    customerId: "u1",
    petId: "p1",
    petName: "Mochi", 
    petType: "Cat", 
    doctorName: "Dr. Maya Okafor", 
    date: "2026-04-27", 
    time: "10:30 AM", 
    type: "normal",
    status: "confirmed",
    createdAt: new Date()
  },
];

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [doctors, setDoctors] = useState<Doctor[]>(seedDoctors);
  const [appointments, setAppointments] = useState<Appointment[]>(seedAppointments);
  const [pets, setPets] = useState<Pet[]>([]);
  const [slots, setSlots] = useState<Slot[]>([]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const userDoc = await getDoc(doc(db, "users", firebaseUser.uid));
          if (userDoc.exists()) {
            const data = userDoc.data();
            setUser({
              id: firebaseUser.uid,
              name: data.name || "User",
              email: firebaseUser.email || "",
              role: data.role || "customer",
              avatar: data.avatar || (data.role === "doctor" ? "👩‍⚕️" : "🐾"),
            });
          } else {
            setUser({
              id: firebaseUser.uid,
              name: "User",
              email: firebaseUser.email || "",
              role: "customer",
              avatar: "🐾",
            });
          }
        } catch (error) {
          console.error("Error fetching user data:", error);
          setUser(null);
        }
      } else {
        setUser(null);
      }
      setIsAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Real-time listener for Pets, Appointments, and Slots
  useEffect(() => {
    if (!user) {
      setPets([]);
      setAppointments([]);
      setSlots([]);
      return;
    }

    // Pets listener
    const petsQ = query(collection(db, "pets"), where("ownerId", "==", user.id));
    const unsubscribePets = onSnapshot(petsQ, (snapshot) => {
      const petsData = snapshot.docs.map(doc => ({
        ...doc.data(),
        id: doc.id,
        createdAt: (doc.data().createdAt as Timestamp).toDate(),
      })) as Pet[];
      setPets(petsData);
    });

    // Appointments listener (changes based on role)
    let apptsQ;
    if (user.role === "admin") {
      apptsQ = query(collection(db, "appointments"));
    } else if (user.role === "doctor") {
      apptsQ = query(collection(db, "appointments"), where("doctorId", "==", user.id));
    } else {
      apptsQ = query(collection(db, "appointments"), where("customerId", "==", user.id));
    }

    const unsubscribeAppts = onSnapshot(apptsQ, (snapshot) => {
      const apptsData = snapshot.docs.map(doc => ({
        ...doc.data(),
        id: doc.id,
        createdAt: (doc.data().createdAt as Timestamp).toDate(),
      })) as Appointment[];
      setAppointments(apptsData.sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`)));
    });

    // Slots listener
    const slotsQ = query(collection(db, "slots"));
    const unsubscribeSlots = onSnapshot(slotsQ, (snapshot) => {
      const slotsData = snapshot.docs.map(doc => ({
        ...doc.data(),
        id: doc.id,
      })) as Slot[];
      setSlots(slotsData);
    });

    // Doctors listener
    const doctorsQ = query(collection(db, "doctors"));
    const unsubscribeDoctors = onSnapshot(doctorsQ, (snapshot) => {
      if (!snapshot.empty) {
        const doctorsData = snapshot.docs.map(doc => ({
          ...doc.data(),
          id: doc.id,
        })) as Doctor[];
        setDoctors(doctorsData.length > 0 ? doctorsData : seedDoctors);
      }
    });

    return () => {
      unsubscribePets();
      unsubscribeAppts();
      unsubscribeSlots();
      unsubscribeDoctors();
    };
  }, [user]);

  const value = useMemo<AppStateValue>(() => ({
    user,
    isAuthLoading,
    setUser,
    doctors,
    toggleEmergency: async (id) => {
      try {
        const { updateDoc, doc, setDoc } = await import("firebase/firestore");
        const targetId = id || user?.id;
        if (!targetId) return;

        const docRef = doc(db, "doctors", targetId);
        const doctor = doctors.find(d => d.id === targetId);
        
        if (doctor) {
          await updateDoc(docRef, { isEmergencyAvailable: !doctor.isEmergencyAvailable });
        } else if (user?.role === 'doctor') {
          // Fail-safe: Create record if missing
          await setDoc(docRef, {
            id: targetId,
            name: user.name,
            email: user.email,
            isEmergencyAvailable: true,
            isAvailable: true,
            specialty: "General Veterinary",
            rating: 5.0,
            reviews: 0,
            fee: 50
          });
        }
      } catch (error) {
        console.error("Error toggling emergency:", error);
      }
    },
    appointments,
    addAppointment: async (a) => {
      if (!user) return;
      try {
        await addDoc(collection(db, "appointments"), {
          ...a,
          customerId: user.id,
          createdAt: Timestamp.now(),
        });
      } catch (error) {
        console.error("Error adding appointment:", error);
        throw error;
      }
    },
    updateAppointmentStatus: async (id, status) => {
      try {
        const { updateDoc, doc } = await import("firebase/firestore");
        await updateDoc(doc(db, "appointments", id), { status });
      } catch (error) {
        console.error("Error updating appointment status:", error);
        throw error;
      }
    },
    pets,
    addPet: async (p) => {
      if (!user) return;
      try {
        await addDoc(collection(db, "pets"), {
          ...p,
          ownerId: user.id,
          createdAt: Timestamp.now(),
        });
      } catch (error) {
        console.error("Error adding pet:", error);
        throw error;
      }
    },
    slots,
    updateSlots: async (doctorId, date, times) => {
      try {
        const { setDoc, doc, collection, query, where, getDocs } = await import("firebase/firestore");
        const q = query(collection(db, "slots"), where("doctorId", "==", doctorId), where("date", "==", date));
        const snapshot = await getDocs(q);
        
        if (!snapshot.empty) {
          const docId = snapshot.docs[0].id;
          await setDoc(doc(db, "slots", docId), { doctorId, date, slots: times }, { merge: true });
        } else {
          await addDoc(collection(db, "slots"), { doctorId, date, slots: times });
        }
      } catch (error) {
        console.error("Error updating slots:", error);
        throw error;
      }
    }
  }), [user, isAuthLoading, doctors, appointments, pets, slots]);

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error("useAppState must be used within AppStateProvider");
  return ctx;
}