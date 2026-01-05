'use client';

import { useState, useEffect } from 'react';
import { adminApi } from '@/lib/api';
import { 
  Save, 
  Globe, 
  Mail, 
  Shield, 
  Bell,
  Palette,
  Database,
  Upload
} from 'lucide-react';

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    // General Settings
    siteName: 'My Blog',
    siteDescription: 'A modern blog built with Next.js',
    siteUrl: 'https://myblog.com',
    adminEmail: 'admin@myblog.com',
    
    // Email Settings
    emailProvider: 'smtp',
    smtpHost: '',
    smtpPort: '587',
    smtpUser: '',
    smtpPassword: '',
    
    // Security Settings
    enableRegistration: true,
    requireEmailVerification: true,
    enableCommentModeration: true,
    maxLoginAttempts: 5,
    
    // Notification Settings
    emailNotifications: true,
    commentNotifications: true,
    newUserNotifications: false,
    
    // Appearance Settings
    theme: 'light',
    primaryColor: '#3C50E0',
    postsPerPage: 10,
    
    // Content Settings
    allowComments: true,
    autoPublish: false,
    enableSEO: true,
  });

  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('general');

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await adminApi.getSettings();
      if (response.success && response.data) {
        setSettings(prev => ({ ...prev, ...response.data }));
      }
    } catch (error) {
      console.log('Settings API not available, using defaults');
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setSettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      await adminApi.updateSettings(settings);
      alert('Settings saved successfully!');
    } catch (error) {
      console.error('Failed to save settings:', error);
      alert('Failed to save settings');
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'general', label: 'General', icon: Globe },
    { id: 'email', label: 'Email', icon: Mail },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'appearance', label: 'Appearance', icon: Palette },
    { id: 'content', label: 'Content', icon: Database },
  ];

  return (
    <>
      {/* Header */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-title-md2 font-semibold text-black dark:text-white">
          Settings
        </h2>
        <button
          onClick={handleSave}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2.5 rounded-md bg-primary py-4 px-10 text-center font-medium text-white hover:bg-opacity-90 disabled:opacity-50 lg:px-8 xl:px-10"
        >
          <Save className="w-5 h-5" />
          {loading ? 'Saving...' : 'Save Settings'}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <div className="rounded-sm border border-stroke bg-white shadow-default dark:border-strokedark dark:bg-boxdark">
            <div className="border-b border-stroke py-4 px-6.5 dark:border-strokedark">
              <h3 className="font-medium text-black dark:text-white">
                Settings Menu
              </h3>
            </div>
            <div className="p-6.5">
              <nav className="space-y-2">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-left rounded-lg transition-colors ${
                      activeTab === tab.id
                        ? 'bg-primary text-white'
                        : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'
                    }`}
                  >
                    <tab.icon className="w-5 h-5" />
                    {tab.label}
                  </button>
                ))}
              </nav>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="lg:col-span-3">
          <div className="rounded-sm border border-stroke bg-white shadow-default dark:border-strokedark dark:bg-boxdark">
            <div className="border-b border-stroke py-4 px-6.5 dark:border-strokedark">
              <h3 className="font-medium text-black dark:text-white">
                {tabs.find(tab => tab.id === activeTab)?.label} Settings
              </h3>
            </div>
            <div className="p-6.5">
              {/* General Settings */}
              {activeTab === 'general' && (
                <div className="space-y-6">
                  <div>
                    <label className="mb-2.5 block text-black dark:text-white">
                      Site Name
                    </label>
                    <input
                      type="text"
                      name="siteName"
                      value={settings.siteName}
                      onChange={handleInputChange}
                      className="w-full rounded border-[1.5px] border-stroke bg-transparent py-3 px-5 text-black outline-none transition focus:border-primary active:border-primary disabled:cursor-default disabled:bg-whiter dark:border-form-strokedark dark:bg-form-input dark:text-white dark:focus:border-primary"
                    />
                  </div>

                  <div>
                    <label className="mb-2.5 block text-black dark:text-white">
                      Site Description
                    </label>
                    <textarea
                      name="siteDescription"
                      value={settings.siteDescription}
                      onChange={handleInputChange}
                      rows={3}
                      className="w-full rounded border-[1.5px] border-stroke bg-transparent py-3 px-5 text-black outline-none transition focus:border-primary active:border-primary disabled:cursor-default disabled:bg-whiter dark:border-form-strokedark dark:bg-form-input dark:text-white dark:focus:border-primary"
                    />
                  </div>

                  <div>
                    <label className="mb-2.5 block text-black dark:text-white">
                      Site URL
                    </label>
                    <input
                      type="url"
                      name="siteUrl"
                      value={settings.siteUrl}
                      onChange={handleInputChange}
                      className="w-full rounded border-[1.5px] border-stroke bg-transparent py-3 px-5 text-black outline-none transition focus:border-primary active:border-primary disabled:cursor-default disabled:bg-whiter dark:border-form-strokedark dark:bg-form-input dark:text-white dark:focus:border-primary"
                    />
                  </div>

                  <div>
                    <label className="mb-2.5 block text-black dark:text-white">
                      Admin Email
                    </label>
                    <input
                      type="email"
                      name="adminEmail"
                      value={settings.adminEmail}
                      onChange={handleInputChange}
                      className="w-full rounded border-[1.5px] border-stroke bg-transparent py-3 px-5 text-black outline-none transition focus:border-primary active:border-primary disabled:cursor-default disabled:bg-whiter dark:border-form-strokedark dark:bg-form-input dark:text-white dark:focus:border-primary"
                    />
                  </div>
                </div>
              )}

              {/* Email Settings */}
              {activeTab === 'email' && (
                <div className="space-y-6">
                  <div>
                    <label className="mb-2.5 block text-black dark:text-white">
                      Email Provider
                    </label>
                    <select
                      name="emailProvider"
                      value={settings.emailProvider}
                      onChange={handleInputChange}
                      className="w-full rounded border-[1.5px] border-stroke bg-transparent py-3 px-5 text-black outline-none transition focus:border-primary active:border-primary dark:border-form-strokedark dark:bg-form-input dark:text-white dark:focus:border-primary"
                    >
                      <option value="smtp">SMTP</option>
                      <option value="sendgrid">SendGrid</option>
                      <option value="mailgun">Mailgun</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="mb-2.5 block text-black dark:text-white">
                        SMTP Host
                      </label>
                      <input
                        type="text"
                        name="smtpHost"
                        value={settings.smtpHost}
                        onChange={handleInputChange}
                        placeholder="smtp.gmail.com"
                        className="w-full rounded border-[1.5px] border-stroke bg-transparent py-3 px-5 text-black outline-none transition focus:border-primary active:border-primary disabled:cursor-default disabled:bg-whiter dark:border-form-strokedark dark:bg-form-input dark:text-white dark:focus:border-primary"
                      />
                    </div>

                    <div>
                      <label className="mb-2.5 block text-black dark:text-white">
                        SMTP Port
                      </label>
                      <input
                        type="text"
                        name="smtpPort"
                        value={settings.smtpPort}
                        onChange={handleInputChange}
                        className="w-full rounded border-[1.5px] border-stroke bg-transparent py-3 px-5 text-black outline-none transition focus:border-primary active:border-primary disabled:cursor-default disabled:bg-whiter dark:border-form-strokedark dark:bg-form-input dark:text-white dark:focus:border-primary"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-2.5 block text-black dark:text-white">
                      SMTP Username
                    </label>
                    <input
                      type="text"
                      name="smtpUser"
                      value={settings.smtpUser}
                      onChange={handleInputChange}
                      className="w-full rounded border-[1.5px] border-stroke bg-transparent py-3 px-5 text-black outline-none transition focus:border-primary active:border-primary disabled:cursor-default disabled:bg-whiter dark:border-form-strokedark dark:bg-form-input dark:text-white dark:focus:border-primary"
                    />
                  </div>

                  <div>
                    <label className="mb-2.5 block text-black dark:text-white">
                      SMTP Password
                    </label>
                    <input
                      type="password"
                      name="smtpPassword"
                      value={settings.smtpPassword}
                      onChange={handleInputChange}
                      className="w-full rounded border-[1.5px] border-stroke bg-transparent py-3 px-5 text-black outline-none transition focus:border-primary active:border-primary disabled:cursor-default disabled:bg-whiter dark:border-form-strokedark dark:bg-form-input dark:text-white dark:focus:border-primary"
                    />
                  </div>
                </div>
              )}

              {/* Security Settings */}
              {activeTab === 'security' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-black dark:text-white font-medium">Enable User Registration</h4>
                      <p className="text-sm text-gray-500">Allow new users to register accounts</p>
                    </div>
                    <label className="flex cursor-pointer select-none items-center">
                      <div className="relative">
                        <input
                          type="checkbox"
                          name="enableRegistration"
                          checked={settings.enableRegistration}
                          onChange={handleInputChange}
                          className="sr-only"
                        />
                        <div className={`box block h-8 w-14 rounded-full ${settings.enableRegistration ? 'bg-primary' : 'bg-gray-300'}`}></div>
                        <div className={`absolute left-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-white transition ${settings.enableRegistration ? 'translate-x-full' : ''}`}></div>
                      </div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-black dark:text-white font-medium">Require Email Verification</h4>
                      <p className="text-sm text-gray-500">Users must verify their email before accessing the site</p>
                    </div>
                    <label className="flex cursor-pointer select-none items-center">
                      <div className="relative">
                        <input
                          type="checkbox"
                          name="requireEmailVerification"
                          checked={settings.requireEmailVerification}
                          onChange={handleInputChange}
                          className="sr-only"
                        />
                        <div className={`box block h-8 w-14 rounded-full ${settings.requireEmailVerification ? 'bg-primary' : 'bg-gray-300'}`}></div>
                        <div className={`absolute left-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-white transition ${settings.requireEmailVerification ? 'translate-x-full' : ''}`}></div>
                      </div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-black dark:text-white font-medium">Enable Comment Moderation</h4>
                      <p className="text-sm text-gray-500">Comments require approval before being published</p>
                    </div>
                    <label className="flex cursor-pointer select-none items-center">
                      <div className="relative">
                        <input
                          type="checkbox"
                          name="enableCommentModeration"
                          checked={settings.enableCommentModeration}
                          onChange={handleInputChange}
                          className="sr-only"
                        />
                        <div className={`box block h-8 w-14 rounded-full ${settings.enableCommentModeration ? 'bg-primary' : 'bg-gray-300'}`}></div>
                        <div className={`absolute left-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-white transition ${settings.enableCommentModeration ? 'translate-x-full' : ''}`}></div>
                      </div>
                    </label>
                  </div>

                  <div>
                    <label className="mb-2.5 block text-black dark:text-white">
                      Max Login Attempts
                    </label>
                    <input
                      type="number"
                      name="maxLoginAttempts"
                      value={settings.maxLoginAttempts}
                      onChange={handleInputChange}
                      min="1"
                      max="10"
                      className="w-full rounded border-[1.5px] border-stroke bg-transparent py-3 px-5 text-black outline-none transition focus:border-primary active:border-primary disabled:cursor-default disabled:bg-whiter dark:border-form-strokedark dark:bg-form-input dark:text-white dark:focus:border-primary"
                    />
                  </div>
                </div>
              )}

              {/* Notifications Settings */}
              {activeTab === 'notifications' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-black dark:text-white font-medium">Email Notifications</h4>
                      <p className="text-sm text-gray-500">Receive email notifications for important events</p>
                    </div>
                    <label className="flex cursor-pointer select-none items-center">
                      <div className="relative">
                        <input
                          type="checkbox"
                          name="emailNotifications"
                          checked={settings.emailNotifications}
                          onChange={handleInputChange}
                          className="sr-only"
                        />
                        <div className={`box block h-8 w-14 rounded-full ${settings.emailNotifications ? 'bg-primary' : 'bg-gray-300'}`}></div>
                        <div className={`absolute left-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-white transition ${settings.emailNotifications ? 'translate-x-full' : ''}`}></div>
                      </div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-black dark:text-white font-medium">Comment Notifications</h4>
                      <p className="text-sm text-gray-500">Get notified when new comments are posted</p>
                    </div>
                    <label className="flex cursor-pointer select-none items-center">
                      <div className="relative">
                        <input
                          type="checkbox"
                          name="commentNotifications"
                          checked={settings.commentNotifications}
                          onChange={handleInputChange}
                          className="sr-only"
                        />
                        <div className={`box block h-8 w-14 rounded-full ${settings.commentNotifications ? 'bg-primary' : 'bg-gray-300'}`}></div>
                        <div className={`absolute left-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-white transition ${settings.commentNotifications ? 'translate-x-full' : ''}`}></div>
                      </div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-black dark:text-white font-medium">New User Notifications</h4>
                      <p className="text-sm text-gray-500">Get notified when new users register</p>
                    </div>
                    <label className="flex cursor-pointer select-none items-center">
                      <div className="relative">
                        <input
                          type="checkbox"
                          name="newUserNotifications"
                          checked={settings.newUserNotifications}
                          onChange={handleInputChange}
                          className="sr-only"
                        />
                        <div className={`box block h-8 w-14 rounded-full ${settings.newUserNotifications ? 'bg-primary' : 'bg-gray-300'}`}></div>
                        <div className={`absolute left-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-white transition ${settings.newUserNotifications ? 'translate-x-full' : ''}`}></div>
                      </div>
                    </label>
                  </div>
                </div>
              )}

              {/* Appearance Settings */}
              {activeTab === 'appearance' && (
                <div className="space-y-6">
                  <div>
                    <label className="mb-2.5 block text-black dark:text-white">
                      Theme
                    </label>
                    <select
                      name="theme"
                      value={settings.theme}
                      onChange={handleInputChange}
                      className="w-full rounded border-[1.5px] border-stroke bg-transparent py-3 px-5 text-black outline-none transition focus:border-primary active:border-primary dark:border-form-strokedark dark:bg-form-input dark:text-white dark:focus:border-primary"
                    >
                      <option value="light">Light</option>
                      <option value="dark">Dark</option>
                      <option value="auto">Auto</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-2.5 block text-black dark:text-white">
                      Primary Color
                    </label>
                    <input
                      type="color"
                      name="primaryColor"
                      value={settings.primaryColor}
                      onChange={handleInputChange}
                      className="w-full h-12 rounded border-[1.5px] border-stroke bg-transparent outline-none transition focus:border-primary active:border-primary dark:border-form-strokedark"
                    />
                  </div>

                  <div>
                    <label className="mb-2.5 block text-black dark:text-white">
                      Posts Per Page
                    </label>
                    <input
                      type="number"
                      name="postsPerPage"
                      value={settings.postsPerPage}
                      onChange={handleInputChange}
                      min="1"
                      max="50"
                      className="w-full rounded border-[1.5px] border-stroke bg-transparent py-3 px-5 text-black outline-none transition focus:border-primary active:border-primary disabled:cursor-default disabled:bg-whiter dark:border-form-strokedark dark:bg-form-input dark:text-white dark:focus:border-primary"
                    />
                  </div>
                </div>
              )}

              {/* Content Settings */}
              {activeTab === 'content' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-black dark:text-white font-medium">Allow Comments</h4>
                      <p className="text-sm text-gray-500">Enable commenting on blog posts</p>
                    </div>
                    <label className="flex cursor-pointer select-none items-center">
                      <div className="relative">
                        <input
                          type="checkbox"
                          name="allowComments"
                          checked={settings.allowComments}
                          onChange={handleInputChange}
                          className="sr-only"
                        />
                        <div className={`box block h-8 w-14 rounded-full ${settings.allowComments ? 'bg-primary' : 'bg-gray-300'}`}></div>
                        <div className={`absolute left-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-white transition ${settings.allowComments ? 'translate-x-full' : ''}`}></div>
                      </div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-black dark:text-white font-medium">Auto Publish</h4>
                      <p className="text-sm text-gray-500">Automatically publish posts when created</p>
                    </div>
                    <label className="flex cursor-pointer select-none items-center">
                      <div className="relative">
                        <input
                          type="checkbox"
                          name="autoPublish"
                          checked={settings.autoPublish}
                          onChange={handleInputChange}
                          className="sr-only"
                        />
                        <div className={`box block h-8 w-14 rounded-full ${settings.autoPublish ? 'bg-primary' : 'bg-gray-300'}`}></div>
                        <div className={`absolute left-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-white transition ${settings.autoPublish ? 'translate-x-full' : ''}`}></div>
                      </div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-black dark:text-white font-medium">Enable SEO</h4>
                      <p className="text-sm text-gray-500">Enable SEO optimization features</p>
                    </div>
                    <label className="flex cursor-pointer select-none items-center">
                      <div className="relative">
                        <input
                          type="checkbox"
                          name="enableSEO"
                          checked={settings.enableSEO}
                          onChange={handleInputChange}
                          className="sr-only"
                        />
                        <div className={`box block h-8 w-14 rounded-full ${settings.enableSEO ? 'bg-primary' : 'bg-gray-300'}`}></div>
                        <div className={`absolute left-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-white transition ${settings.enableSEO ? 'translate-x-full' : ''}`}></div>
                      </div>
                    </label>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}