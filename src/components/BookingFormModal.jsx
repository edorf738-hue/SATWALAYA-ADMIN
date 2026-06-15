import { useState } from "react";

function BookingFormModal({ onClose, onSubmit }) {
  const [formData, setFormData] = useState({
    owner: "",
    pet: "",
    service: "Pet Hotel",
    status: "Pending",
    payment: "Menunggu",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    onSubmit({
      id: Date.now(),
      ...formData,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white w-full max-w-lg rounded-2xl p-6 shadow-xl">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold text-slate-800">Tambah Booking</h2>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            name="owner"
            value={formData.owner}
            onChange={handleChange}
            placeholder="Nama customer"
            required
            className="w-full border border-slate-300 rounded-xl px-4 py-2 outline-none focus:border-indigo-500"
          />

          <input
            name="pet"
            value={formData.pet}
            onChange={handleChange}
            placeholder="Nama hewan"
            required
            className="w-full border border-slate-300 rounded-xl px-4 py-2 outline-none focus:border-indigo-500"
          />

          <select
            name="service"
            value={formData.service}
            onChange={handleChange}
            className="w-full border border-slate-300 rounded-xl px-4 py-2 outline-none focus:border-indigo-500"
          >
            <option value="Pet Hotel">Pet Hotel</option>
            <option value="Grooming">Grooming</option>
          </select>

          <select
            name="payment"
            value={formData.payment}
            onChange={handleChange}
            className="w-full border border-slate-300 rounded-xl px-4 py-2 outline-none focus:border-indigo-500"
          >
            <option value="Menunggu">Menunggu</option>
            <option value="Lunas">Lunas</option>
          </select>

          <button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-xl font-medium transition">
            Simpan Booking
          </button>
        </form>
      </div>
    </div>
  );
}

export default BookingFormModal;
