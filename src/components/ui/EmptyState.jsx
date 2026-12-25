import React from 'react';

export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="luxury-card rounded-3xl px-6 py-12 text-center flex flex-col items-center justify-center">
      {Icon && (
        <div className="w-12 h-12 rounded-2xl bg-[#F4F0E8] text-[#C5A059] flex items-center justify-center mb-4">
          <Icon className="w-5 h-5" />
        </div>
      )}
      <h3 className="font-heading text-xl font-medium text-[#23211E]">{title}</h3>
      {description && (
        <p className="text-sm text-[#6E685F] max-w-md mt-1.5 leading-relaxed">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
