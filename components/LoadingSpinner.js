export default function LoadingSpinner() {
  return (
    <div className="flex justify-start mb-4">
      <div className="bg-[#CBDCEB] text-gray-800 px-4 py-2 rounded-lg shadow-sm">
        <div className="flex items-center space-x-2">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-600"></div>
          <span className="text-sm">Thinking...</span>
        </div>
      </div>
    </div>
  )
}
