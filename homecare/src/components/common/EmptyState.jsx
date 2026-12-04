export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="bg-white border border-[#E6DDD0] rounded-2xl p-10 text-center shadow-xs">
      {Icon && (
        <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-[#F3ECE1] border border-[#E6DDD0] flex items-center justify-center text-[#A67C52]">
          <Icon className="w-6 h-6" />
        </div>
      )}
      <h3 className="font-serif text-lg font-semibold text-[#1F1D1A] mb-1">
        {title}
      </h3>
      {description && (
        <p className="text-sm text-[#5C554C] max-w-md mx-auto mb-5">
          {description}
        </p>
      )}
      {action}
    </div>
  );
}
