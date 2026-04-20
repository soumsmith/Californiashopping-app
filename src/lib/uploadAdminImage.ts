import api from './api'

export type MediaUploadResult = {
  url: string
  widthPx: number
  heightPx: number
  sizeBytes: number
  contentType: string
  coherenceHint: string
}

export async function uploadAdminImage(file: File, purpose: string): Promise<MediaUploadResult> {
  const { data } = await api.post<MediaUploadResult>(
    `/admin/uploads/image?purpose=${encodeURIComponent(purpose)}`,
    file,
    {
      headers: {
        'Content-Type': 'application/octet-stream',
        'X-Image-Content-Type': file.type || 'image/jpeg',
      },
    },
  )
  return data
}
