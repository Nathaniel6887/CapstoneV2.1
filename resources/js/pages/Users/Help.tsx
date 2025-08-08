import React from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import { useAppearance } from '@/hooks/use-appearance';

const breadcrumbs = [
  { title: 'Dashboard', href: '/user/dashboard' },
  { title: 'Help & Support', href: '/user/help' },
];

export default function Help() {
  // Automatically follow system appearance
  useAppearance();
  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Help & Support" />
      <div className="p-2 sm:p-4 lg:p-8 space-y-4 sm:space-y-6 lg:space-y-8 bg-gray-50 dark:bg-gray-900 min-h-screen">
        <h1 className="text-xl sm:text-2xl font-bold dark:text-white">Help & Support</h1>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6 lg:gap-8">
          {/* Quick Help */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-3 sm:p-4 lg:p-6">
            <h2 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4 dark:text-white">Quick Help</h2>
            <div className="space-y-3 sm:space-y-4">
              <div className="border-l-4 border-blue-500 pl-3 sm:pl-4">
                <h3 className="font-medium dark:text-white text-sm sm:text-base">How to process a sale?</h3>
                <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 mt-1">
                  Go to Point of Sale, select products, add quantities, and click "Complete Sale".
                </p>
              </div>
              <div className="border-l-4 border-green-500 pl-3 sm:pl-4">
                <h3 className="font-medium dark:text-white text-sm sm:text-base">How to check inventory?</h3>
                <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 mt-1">
                  Visit Inventory View to see all products, stock levels, and prices.
                </p>
              </div>
              <div className="border-l-4 border-purple-500 pl-3 sm:pl-4">
                <h3 className="font-medium dark:text-white text-sm sm:text-base">How to view my sales?</h3>
                <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 mt-1">
                  Go to My Sales to see your complete sales history and details.
                </p>
              </div>
            </div>
          </div>

          {/* Contact Information */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-3 sm:p-4 lg:p-6">
            <h2 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4 dark:text-white">Contact Support</h2>
            <div className="space-y-3 sm:space-y-4">
              <div className="flex items-center space-x-2 sm:space-x-3">
                <div className="w-6 h-6 sm:w-8 sm:h-8 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center flex-shrink-0">
                  <svg className="w-3 h-3 sm:w-4 sm:h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-medium dark:text-white text-sm sm:text-base">Email Support</div>
                  <div className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 truncate">support@hardwarestore.com</div>
                </div>
              </div>
              <div className="flex items-center space-x-2 sm:space-x-3">
                <div className="w-6 h-6 sm:w-8 sm:h-8 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center flex-shrink-0">
                  <svg className="w-3 h-3 sm:w-4 sm:h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-medium dark:text-white text-sm sm:text-base">Phone Support</div>
                  <div className="text-xs sm:text-sm text-gray-600 dark:text-gray-300">+63 912 345 6789</div>
                </div>
              </div>
              <div className="flex items-center space-x-2 sm:space-x-3">
                <div className="w-6 h-6 sm:w-8 sm:h-8 bg-purple-100 dark:bg-purple-900 rounded-full flex items-center justify-center flex-shrink-0">
                  <svg className="w-3 h-3 sm:w-4 sm:h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-medium dark:text-white text-sm sm:text-base">Office Hours</div>
                  <div className="text-xs sm:text-sm text-gray-600 dark:text-gray-300">Mon-Fri: 8:00 AM - 6:00 PM</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-3 sm:p-4 lg:p-6">
          <h2 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4 dark:text-white">Frequently Asked Questions</h2>
          <div className="space-y-3 sm:space-y-4">
            <div className="border rounded-lg p-3 sm:p-4 dark:border-gray-700">
              <h3 className="font-medium mb-2 dark:text-white text-sm sm:text-base">What if I make a mistake in a sale?</h3>
              <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300">
                Contact your administrator immediately. They can void the transaction and create a new one if needed.
              </p>
            </div>
            <div className="border rounded-lg p-3 sm:p-4 dark:border-gray-700">
              <h3 className="font-medium mb-2 dark:text-white text-sm sm:text-base">How do I know if a product is in stock?</h3>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Check the Inventory View page. Products show stock levels and status (In Stock, Low Stock, Out of Stock).
              </p>
            </div>
            <div className="border rounded-lg p-4 dark:border-gray-700">
              <h3 className="font-medium mb-2 dark:text-white">Can I give discounts to customers?</h3>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Yes, you can use price overrides in the Point of Sale system. Select the product and enter a custom price.
              </p>
            </div>
            <div className="border rounded-lg p-4 dark:border-gray-700">
              <h3 className="font-medium mb-2 dark:text-white">What if the system is not working?</h3>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Try refreshing the page first. If the problem persists, contact technical support immediately.
              </p>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
} 