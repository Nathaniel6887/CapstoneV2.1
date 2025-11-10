import AppLogoIcon from './app-logo-icon';

export default function AppLogo() {
    return (
        <div className="flex items-center gap-3">
            <div className="relative flex aspect-square size-11 shrink-0 items-center justify-center rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-lg shadow-black/5 ring-1 ring-gray-200/50 dark:ring-gray-700/50 transition-all duration-300 hover:shadow-xl hover:shadow-black/10 hover:scale-105">
                <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-white/20 to-transparent opacity-60 dark:from-black/10 dark:opacity-50"></div>
                <AppLogoIcon className="relative z-10 size-7 fill-current text-gray-900 dark:text-white drop-shadow-sm transition-transform duration-300 hover:rotate-6" />
            </div>
            <div className="flex min-w-0 flex-1 flex-col justify-center text-left">
                <span className="truncate text-sm font-bold leading-tight tracking-tight bg-gradient-to-r from-indigo-700 to-purple-700 bg-clip-text text-transparent dark:from-indigo-300 dark:to-purple-300 transition-colors">
                    JeBe Hardware
                </span>
                <span className="truncate text-[10px] font-medium leading-none text-indigo-600/70 dark:text-indigo-400/70 mt-0.5 group-data-[collapsible=icon]:hidden">
                    Hardware Solutions
                </span>
            </div>
        </div>
    );
}
