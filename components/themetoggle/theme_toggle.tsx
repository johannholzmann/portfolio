import { useTheme } from 'next-themes'
import { useHasHydrated } from "@/lib/use-has-hydrated";

const ThemeToggle = () => {
  const { theme, setTheme } = useTheme()
  const hasHydrated = useHasHydrated();
  const icon = hasHydrated ? (theme === "dark" ? "☀️" : "🌙") : "";

  return (
    <button className={`text-2xl hover:animate-spin`} type='button' onClick={() => setTheme(theme == 'dark' ? 'light' : 'dark')}>
      <span>{icon}</span>
    </button>
  )
}

export default ThemeToggle;