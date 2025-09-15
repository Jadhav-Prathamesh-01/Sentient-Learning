'use client';

import React from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

interface RoleSelectionDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

const RoleSelectionDialog: React.FC<RoleSelectionDialogProps> = ({ isOpen, onClose }) => {
  const router = useRouter();

  if (!isOpen) return null;

  const handleRoleSelect = (role: 'student' | 'teacher') => {
    onClose();
    router.push(`/auth?role=${role}`);
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-8 relative shadow-2xl border border-gray-200">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-2xl font-bold"
        >
          ×
        </button>

        {/* Header */}
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Select Your Role to Login</h2>
        </div>

        {/* Role Selection */}
        <div className="grid grid-cols-2 gap-4">
          {/* Student Option */}
          <button
            onClick={() => handleRoleSelect('student')}
            className="flex flex-col items-center p-6 border-2 border-gray-200 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all duration-200 group"
          >
            <div className="w-16 h-16 mb-4 flex items-center justify-center">
              <Image
                src="/icon-backpack.svg"
                alt="Student"
                width={64}
                height={64}
                className="group-hover:scale-110 transition-transform duration-200"
              />
            </div>
            <span className="text-lg font-semibold text-gray-800 group-hover:text-blue-600">
              Student
            </span>
          </button>

          {/* Teacher Option */}
          <button
            onClick={() => handleRoleSelect('teacher')}
            className="flex flex-col items-center p-6 border-2 border-gray-200 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all duration-200 group"
          >
            <div className="w-16 h-16 mb-4 flex items-center justify-center">
              <Image
                src="/icon-briefcase.svg"
                alt="Teacher"
                width={64}
                height={64}
                className="group-hover:scale-110 transition-transform duration-200"
              />
            </div>
            <span className="text-lg font-semibold text-gray-800 group-hover:text-blue-600">
              Teacher
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default RoleSelectionDialog;