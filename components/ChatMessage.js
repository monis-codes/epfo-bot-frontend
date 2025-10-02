export default function ChatMessage({ message, isUser }) {
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
      <div
        className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg shadow-sm ${
          isUser
            ? 'bg-[#6D94C5] text-white'
            : 'bg-[#CBDCEB] text-gray-800'
        }`}
      >
        <p className="text-sm">{message}</p>
      </div>
    </div>
  )
}
