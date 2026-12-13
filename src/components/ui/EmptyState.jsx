import React from 'react';
import { Inbox } from 'lucide-react';

export function EmptyState({
  icon: Icon = Inbox,
  title = 'No records found',
  description = 'Try adjusting your search or filter criteria to see more results.',
  action,
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-6 rounded-2xl bg-white border border-[#E8E4DC]">
      <div className="w-12 h-12 rounded-2xl bg-[#F5F3EF] border border-[#E8E4DC] flex items-center justify-center text-[#646778] mb-3.5">
        <Icon className="w-5 h-5" />
      </div>
      <h4 className="text-[15px] font-semibold text-[#17172B]">{title}</h4>
      <p className="mt-1 text-[13px] text-[#646778] max-w-sm">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
