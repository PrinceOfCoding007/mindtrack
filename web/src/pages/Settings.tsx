/**
 * Settings page - user preferences and app configuration
 */
import React from 'react';
import { authAPI } from '../lib/api';

export const Settings: React.FC = () => {
  const handleLogout = () => {
    authAPI.logout();
    window.location.href = '/login';
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">⚙️ Settings</h1>
          <p className="text-gray-600">Manage your MindTrack preferences</p>
        </div>

        {/* Settings Cards */}
        <div className="space-y-4">
          {/* Account */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Account</h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-700">Profile</span>
                <button className="text-blue-500 hover:text-blue-600">Edit</button>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-700">Change Password</span>
                <button className="text-blue-500 hover:text-blue-600">Update</button>
              </div>
            </div>
          </div>

          {/* Preferences */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Preferences</h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-700">Language</span>
                <select className="px-3 py-1 border border-gray-300 rounded">
                  <option value="en">English</option>
                  <option value="hi">हिंदी (Hindi)</option>
                  <option value="pa">ਪੰਜਾਬੀ (Punjabi)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Data */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Data</h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-700">Export Chat History</span>
                <button className="text-blue-500 hover:text-blue-600">Download</button>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-700">Clear Chat History</span>
                <button className="text-red-500 hover:text-red-600">Clear</button>
              </div>
            </div>
          </div>

          {/* About */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">About</h2>
            <div className="space-y-2 text-sm text-gray-600">
              <p><strong>MindTrack</strong> v0.1.0</p>
              <p>Local-first emotional wellness AI companion</p>
              <p className="pt-2 border-t border-gray-200 mt-3">
                🔒 All your data stays on your device<br />
                🧠 Powered by local AI models<br />
                🎵 Mindful reflection with soothing music
              </p>
            </div>
          </div>

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="w-full py-3 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors"
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  );
};
