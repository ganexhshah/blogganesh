'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { 
  Menu, 
  Search, 
  Bell, 
  Settings, 
  User, 
  LogOut,
  ChevronDown
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

interface HeaderProps {
  sidebarOpen: boolean;
  setSidebarOpen: (arg0: boolean) => void;
}

const AdminHeader = ({ sidebarOpen, setSidebarOpen }: HeaderProps) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-999 flex w-full bg-white drop-shadow-1 dark:bg-boxdark dark:drop-shadow-none">
      <div className="flex flex-grow items-center justify-between px-4 py-4 shadow-2 md:px-6 2xl:px-11">
        <div className="flex items-center gap-2 sm:gap-4 lg:hidden">
          {/* Hamburger Toggle BTN */}
          <button
            aria-controls="sidebar"
            onClick={(e) => {
              e.stopPropagation();
              setSidebarOpen(!sidebarOpen);
            }}
            className="z-99999 block rounded-sm border border-stroke bg-white p-1.5 shadow-sm dark:border-strokedark dark:bg-boxdark lg:hidden"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>

        <div className="hidden sm:block">
          <div className="relative">
            <button className="absolute left-0 top-1/2 -translate-y-1/2">
              <Search className="w-5 h-5 text-gray-400" />
            </button>

            <input
              type="text"
              placeholder="Type to search..."
              className="w-full bg-transparent pl-9 pr-4 text-black focus:outline-none dark:text-white xl:w-125"
            />
          </div>
        </div>

        <div className="flex items-center gap-3 2xsm:gap-7">
          <ul className="flex items-center gap-2 2xsm:gap-4">
            {/* Dark mode toggle */}
            <li>
              <button className="relative flex h-8.5 w-8.5 items-center justify-center rounded-full border-[0.5px] border-stroke bg-gray hover:text-primary dark:border-strokedark dark:bg-meta-4 dark:text-white">
                <svg
                  className="dark:hidden"
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M7.99998 11.9999C10.2091 11.9999 12 10.2091 12 7.99993C12 5.79075 10.2091 3.99993 7.99998 3.99993C5.79081 3.99993 3.99998 5.79075 3.99998 7.99993C3.99998 10.2091 5.79081 11.9999 7.99998 11.9999Z"
                    fill="currentColor"
                  />
                  <path
                    d="M13.5 7.5L12.5 6.5M12.5 9.5L13.5 8.5M8.5 2.5L7.5 1.5M7.5 14.5L8.5 13.5M2.5 7.5L1.5 6.5M1.5 9.5L2.5 8.5M2.5 2.5L1.5 1.5M14.5 2.5L13.5 1.5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
                <svg
                  className="hidden dark:inline-block"
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M14.3533 10.62C14.2395 10.6615 14.1209 10.6944 14 10.7188C13.1891 10.9193 12.3214 10.8836 11.5338 10.6151C10.7462 10.3467 10.0771 9.85952 9.61132 9.21769C9.14553 8.57586 8.90422 7.80739 8.91948 7.03045C8.93474 6.25351 9.20590 5.49432 9.69641 4.87118C10.1869 4.24804 10.8729 3.79139 11.6564 3.56553C11.7781 3.53479 11.8953 3.49564 12.0075 3.44901C11.2187 2.24234 10.0291 1.34547 8.61918 0.914963C7.20928 0.484456 5.68041 0.548880 4.32597 1.09853C2.97153 1.64818 1.86498 2.64656 1.1867 3.92362C0.508415 5.20068 0.295648 6.67706 0.582235 8.09794C0.868821 9.51882 1.63718 10.8098 2.76653 11.7498C3.89589 12.6898 5.31278 13.2242 6.79314 13.2723C8.27349 13.3204 9.72281 12.8797 10.9296 12.0121C12.1364 11.1445 13.0291 9.89171 13.4822 8.45784C13.9353 7.02397 13.9245 5.47584 13.4509 4.04918C13.9724 5.21621 14.0457 6.53066 13.6593 7.74699C13.2729 8.96332 12.4502 10.0018 11.3207 10.6693C11.2024 10.7379 11.0827 10.8046 10.9617 10.8693C12.2637 10.6271 13.4533 9.9313 14.3533 10.62Z"
                    fill="currentColor"
                  />
                </svg>
              </button>
            </li>

            {/* Notification */}
            <li className="relative">
              <button
                className="relative flex h-8.5 w-8.5 items-center justify-center rounded-full border-[0.5px] border-stroke bg-gray hover:text-primary dark:border-strokedark dark:bg-meta-4 dark:text-white"
                onClick={() => setNotificationOpen(!notificationOpen)}
              >
                <span className="absolute -top-0.5 -right-0.5 z-1 h-2 w-2 rounded-full bg-meta-1">
                  <span className="absolute -z-1 inline-flex h-full w-full animate-ping rounded-full bg-meta-1 opacity-75"></span>
                </span>
                <Bell className="w-4 h-4" />
              </button>

              {/* Notification Dropdown */}
              {notificationOpen && (
                <div className="absolute -right-27 mt-2.5 flex h-90 w-75 flex-col rounded-sm border border-stroke bg-white shadow-default dark:border-strokedark dark:bg-boxdark sm:right-0 sm:w-80">
                  <div className="px-4.5 py-3">
                    <h5 className="text-sm font-medium text-bodydark2">
                      Notifications
                    </h5>
                  </div>

                  <ul className="flex h-auto flex-col overflow-y-auto">
                    <li>
                      <Link
                        className="flex flex-col gap-2.5 border-t border-stroke px-4.5 py-3 hover:bg-gray-2 dark:border-strokedark dark:hover:bg-meta-4"
                        href="#"
                      >
                        <p className="text-sm">
                          <span className="text-black dark:text-white">
                            New comment on your post
                          </span>{' '}
                          "Getting Started with React"
                        </p>

                        <p className="text-xs">12 May, 2025</p>
                      </Link>
                    </li>
                    <li>
                      <Link
                        className="flex flex-col gap-2.5 border-t border-stroke px-4.5 py-3 hover:bg-gray-2 dark:border-strokedark dark:hover:bg-meta-4"
                        href="#"
                      >
                        <p className="text-sm">
                          <span className="text-black dark:text-white">
                            Your post has been published
                          </span>{' '}
                          "Advanced TypeScript Tips"
                        </p>

                        <p className="text-xs">24 Feb, 2025</p>
                      </Link>
                    </li>
                  </ul>
                </div>
              )}
            </li>
          </ul>

          {/* User Area */}
          <div className="relative">
            <button
              className="flex items-center gap-4"
              onClick={() => setDropdownOpen(!dropdownOpen)}
            >
              <span className="hidden text-right lg:block">
                <span className="block text-sm font-medium text-black dark:text-white">
                  {user?.name}
                </span>
                <span className="block text-xs capitalize">{user?.role}</span>
              </span>

              <span className="h-12 w-12 rounded-full">
                {user?.avatar ? (
                  <Image
                    width={112}
                    height={112}
                    src={user.avatar}
                    style={{
                      width: "auto",
                      height: "auto",
                    }}
                    alt="User"
                    className="rounded-full"
                  />
                ) : (
                  <div className="h-12 w-12 rounded-full bg-blue-600 flex items-center justify-center">
                    <span className="text-white font-medium">
                      {user?.name?.charAt(0).toUpperCase()}
                    </span>
                  </div>
                )}
              </span>

              <ChevronDown className="w-4 h-4" />
            </button>

            {/* Dropdown Start */}
            {dropdownOpen && (
              <div className="absolute right-0 mt-4 flex w-62.5 flex-col rounded-sm border border-stroke bg-white shadow-default dark:border-strokedark dark:bg-boxdark">
                <ul className="flex flex-col gap-5 border-b border-stroke px-6 py-7.5 dark:border-strokedark">
                  <li>
                    <Link
                      href="/admin/profile"
                      className="flex items-center gap-3.5 text-sm font-medium duration-300 ease-in-out hover:text-primary lg:text-base"
                    >
                      <User className="w-5 h-5" />
                      My Profile
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/admin/settings"
                      className="flex items-center gap-3.5 text-sm font-medium duration-300 ease-in-out hover:text-primary lg:text-base"
                    >
                      <Settings className="w-5 h-5" />
                      Account Settings
                    </Link>
                  </li>
                </ul>
                <button
                  onClick={logout}
                  className="flex items-center gap-3.5 px-6 py-4 text-sm font-medium duration-300 ease-in-out hover:text-primary lg:text-base"
                >
                  <LogOut className="w-5 h-5" />
                  Log Out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default AdminHeader;