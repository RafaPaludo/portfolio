export function copyToClipboard(toCopy: string, message: string = 'Copiado para a área de transferência') {
  const toast = useToast()
  navigator.clipboard.writeText(toCopy).then(() => {
    toast.add({ title: message, color: 'success', icon: 'i-lucide-check-circle' })
  })
}
