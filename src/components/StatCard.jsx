function StatCard({ title, value, icon: Icon, sub, subColor }) {
  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">{title}</p>
          <h2 className="text-3xl font-bold text-slate-800 mt-2">{value}</h2>
          {sub && (
            <p className={`text-xs mt-1 ${subColor || "text-slate-400"}`}>
              {sub}
            </p>
          )}
        </div>
        <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
          <Icon size={24} />
        </div>
      </div>
    </div>
  );
}

export default StatCard;
