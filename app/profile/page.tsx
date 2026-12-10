"use client";
import { useState, useEffect } from "react";
import { api } from "@/lib/api";

export default function MyProfilePage() {
  const [editing, setEditing] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  const [form, setForm] = useState<any>({});
  const [profilePic, setProfilePic] = useState<string | null>(null);
  const [coverPic, setCoverPic] = useState<string | null>(null);

const handleCoverChange = (e: any) => { const f = e.target.files?.[0]; if(!f) return; const r = new FileReader(); r.onload = () => { setCoverPic(r.result as string); localStorage.setItem("cover_pic_" + profile?.email, r.result as string); }; r.readAsDataURL(f); };
const handlePicChange = (e: any) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const url = reader.result as string;
    setProfilePic(url);
    localStorage.setItem("profile_pic_" + (profile?.email || profile?.id || form.email), url);
  };
  reader.readAsDataURL(file);
};

  useEffect(() => {
    const load = async () => {
      try {
        const data: any = await api("/me");
        const user = data.user || data;
        setProfile(user);
        
const saved = localStorage.getItem("profile_pic_" + (user.email || user.id));
const savedCover = localStorage.getItem("cover_pic_" + (user.email || user.id));
if (saved) setProfilePic(saved); else setProfilePic(null);
if (savedCover) setCoverPic(savedCover);
        setForm({
          name: user.name || "",
          email: user.email || "",
          phone: user.phone || "",
          business_name: user.business_name || "",
          address: user.address || "",
          bank_name: user.bank_name || "",
          bank_branch: user.bank_branch || "",
          account_number: user.account_number || "",
          account_holder_name: user.account_holder_name || "",
        });
      } catch (e) {
        console.log("API error", e);
      }
    };
    load();
  }, []);

  const update = (key: string, value: string) => {
    setForm({ ...form, [key]: value });
  };

  const handleSave = async () => {
    try {
      const data: any = await api("/me", {
        method: "PATCH",
        body: JSON.stringify(form),
      });
      const user = data.user || data;
      setProfile(user);
      setForm({
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
        business_name: user.business_name || "",
        address: user.address || "",
        bank_name: user.bank_name || "",
        bank_branch: user.bank_branch || "",
        account_number: user.account_number || "",
        account_holder_name: user.account_holder_name || "",
      });
      setEditing(false);
    } catch (e) {
      alert("Save failed. Please check the backend.");
    }
  };

  const handleCancel = () => {
    setForm(profile);
    setEditing(false);
  };

  if (!profile) return <p className="p-6">Loading...</p>;

  const display = editing ? form : profile;
  const coverImage = profile.role?.toLowerCase() === "retailer" ? "https://images.unsplash.com/photo-1542838132-92c53300491e?w=2000&q=80" : "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=2000&q=80";

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center gap-3 mb-4">
          <button onClick={() => window.history.back()} className="text-xl">←</button>
          <h1 className="text-xl font-bold">My Profile</h1>
        </div>
        <div className="rounded-2xl overflow-hidden shadow mb-4 h-72 relative"><img src={coverPic || coverImage} alt="Cover" className="w-full h-full object-cover" />{editing && <><label htmlFor="cover-upload" className="absolute top-3 right-3 bg-black/60 text-white text-xs px-3 py-2 rounded-full cursor-pointer">📷 Change Cover</label><input id="cover-upload" type="file" accept="image/*" className="hidden" onChange={handleCoverChange} /></>}{editing && <><label htmlFor="cover-upload" className="absolute bottom-3 right-3 bg-black/60 text-white text-xs px-3 py-2 rounded-full cursor-pointer">📷 Change Cover</label><input id="cover-upload" type="file" accept="image/*" className="hidden" onChange={handleCoverChange} /></>}</div>

        <div className="bg-white rounded-2xl p-5 shadow mb-4 -mt-12 mx-3 relative z-10">
          <div className="flex items-center gap-4">
            <div className="relative">
  <div className="w-20 h-20 rounded-full bg-orange-100 border-4 border-white flex items-center justify-center text-2xl font-bold text-orange-600 overflow-hidden">
    {profilePic ? (
      <img src={profilePic} alt="Profile" className="w-full h-full object-cover" />
    ) : (
      display.name ? display.name.charAt(0).toUpperCase() : "U"
    )}
  </div>
  {editing && (
  <>
  <label htmlFor="pic-upload" className="block mt-2 bg-orange-500 text-white text-xs px-3 py-1 rounded-full cursor-pointer whitespace-nowrap text-center">📷 Change Photo</label>
    <input id="pic-upload" type="file" accept="image/*" className="hidden" onChange={handlePicChange} />
  </>
)}
</div>
            <div className="flex-1">
              <h2 className="font-bold text-lg">{display.name}</h2>
              <p className="text-sm text-gray-500">{display.email}</p>
              <p className="text-sm text-gray-500">{display.business_name}</p>
            </div>
            {!editing ? (
              <button onClick={() => setEditing(true)} className="bg-orange-500 text-white px-4 py-2 rounded-lg text-sm">Edit</button>
            ) : (
              <div className="flex gap-2">
                <button onClick={handleSave} className="bg-green-500 text-white px-4 py-2 rounded-lg text-sm">Save</button>
                <button onClick={handleCancel} className="bg-gray-200 px-4 py-2 rounded-lg text-sm">Cancel</button>
              </div>
            )}
          </div>

          {editing && (
            <div className="mt-4 space-y-3">
              <div>
                <label className="text-sm text-gray-500">Full Name</label>
                <input value={form.name || ""} onChange={(e) => update("name", e.target.value)} className="w-full border rounded-lg p-2 mt-1" />
              </div>
              <div>
                <label className="text-sm text-gray-500">Phone</label>
                <input value={form.phone || ""} onChange={(e) => update("phone", e.target.value)} className="w-full border rounded-lg p-2 mt-1" />
              </div>
              <div>
                <label className="text-sm text-gray-500">Business Name</label>
                <input value={form.business_name || ""} onChange={(e) => update("business_name", e.target.value)} className="w-full border rounded-lg p-2 mt-1" />
              </div>
              <div>
                <label className="text-sm text-gray-500">Address</label>
                <input value={form.address || ""} onChange={(e) => update("address", e.target.value)} className="w-full border rounded-lg p-2 mt-1" />
              </div>
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl p-5 shadow mb-4">
          <h3 className="font-bold mb-3">Contact Information</h3>
          <p className="text-sm text-gray-500">Email</p>
          <p className="mb-2">{display.email}</p>
          <p className="text-sm text-gray-500">Phone</p>
          <p className="mb-2">{display.phone || "-"}</p>
          <p className="text-sm text-gray-500">Address</p>
          <p>{display.address || "-"}</p>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow mb-4">
          <h3 className="font-bold mb-3">Business Information</h3>
          <p className="text-sm text-gray-500">Business Name</p>
          <p>{display.business_name || "-"}</p>
        </div>
        
        {profile.role?.toLowerCase() !== "retailer" && (
        <div className="bg-white rounded-2xl p-5 shadow">
         <h3 className="font-bold mb-3">Bank Details</h3>
        
        
          {editing ? (
            <div className="space-y-3">
              <div>
                <label className="text-sm text-gray-500">Bank Name</label>
                <input value={form.bank_name || ""} onChange={(e) => update("bank_name", e.target.value)} placeholder="Ex: Sampath Bank" className="w-full border rounded-lg p-2 mt-1" />
              </div>
              <div>
                <label className="text-sm text-gray-500">Branch</label>
                <input value={form.bank_branch || ""} onChange={(e) => update("bank_branch", e.target.value)} placeholder="Ex: Kandy" className="w-full border rounded-lg p-2 mt-1" />
              </div>
              <div>
                <label className="text-sm text-gray-500">Account Number</label>
                <input value={form.account_number || ""} onChange={(e) => update("account_number", e.target.value)} placeholder="Ex: 123456789" className="w-full border rounded-lg p-2 mt-1" />
              </div>
              <div>
                <label className="text-sm text-gray-500">Account Holder Name</label>
                <input value={form.account_holder_name || ""} onChange={(e) => update("account_holder_name", e.target.value)} placeholder="Ex: Rasini Perera" className="w-full border rounded-lg p-2 mt-1" />
              </div>
            </div>
          ) : (
            <div>
              <p className="text-sm text-gray-500">Bank Name</p>
              <p className="mb-2">{display.bank_name || "-"}</p>
              <p className="text-sm text-gray-500">Branch</p>
              <p className="mb-2">{display.bank_branch || "-"}</p>
              <p className="text-sm text-gray-500">Account Number</p>
              <p className="mb-2">{display.account_number || "-"}</p>
              <p className="text-sm text-gray-500">Account Holder Name</p>
              <p>{display.account_holder_name || "-"}</p>
            </div>
          )}
        </div>
        )}
      </div>
      {editing ? (
  <div className="flex gap-3 mt-6">
    <button
      onClick={handleSave}
      className="bg-emerald-600 text-white px-6 py-2 rounded-lg"
    >
      Save
    </button>
    <button
      onClick={() => setEditing(false)}
      className="bg-gray-200 px-6 py-2 rounded-lg"
    >
      Cancel
    </button>
  </div>
) : (
  <button
    onClick={() => setEditing(true)}
    className="bg-emerald-600 text-white px-6 py-2 rounded-lg mt-6"
  >
    Edit Profile
  </button>
)}
    </div>
  );
}