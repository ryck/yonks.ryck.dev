/** Saves `text` as a file in the browser: nothing is uploaded anywhere. */
export function download(fileName: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const a = document.createElement("a")
  a.href = url
  a.download = fileName
  a.click()
  // After the click has been handled, so the download has the URL.
  setTimeout(() => URL.revokeObjectURL(url), 0)
}
