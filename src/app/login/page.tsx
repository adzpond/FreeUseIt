import { login, signup } from './actions'

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ message?: string; error?: string }>
}) {
  const { message, error } = await searchParams
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-gray-50">
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-xl shadow-lg">
        <h1 className="text-3xl font-bold text-center text-green-600">Free Use It</h1>
        <p className="text-center text-gray-600 font-medium">Community Recycling Platform</p>
        
        {message && (
          <div className="p-3 text-sm font-medium text-green-700 bg-green-50 border border-green-200 rounded-md">
            {message}
          </div>
        )}

        {error && (
          <div className="p-3 text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-md">
            {error}
          </div>
        )}

        <form className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              required
              className="w-full px-4 py-2 mt-1 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500 outline-none"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              required
              className="w-full px-4 py-2 mt-1 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500 outline-none"
              placeholder="••••••••"
            />
          </div>
          <div className="flex flex-col space-y-2 pt-4">
            <button
              formAction={login}
              className="w-full py-2 px-4 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-md transition-colors shadow-sm"
            >
              Log In
            </button>
            <button
              formAction={signup}
              className="w-full py-2 px-4 bg-white border border-green-600 text-green-600 hover:bg-green-50 font-semibold rounded-md transition-colors"
            >
              Sign Up
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
