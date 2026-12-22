export interface QrError {
  title: string
  message: string
  /** Worth offering a "try again" button (transient network/service problems). */
  retryable: boolean
}

const TITLES: Readonly<Record<QrApiErrorCode, { title: string, retryable: boolean }>> = {
  INVALID_OPTIONS: { title: 'Configuração inválida', retryable: false },
  UPSTREAM_TIMEOUT: { title: 'Tempo esgotado', retryable: true },
  UPSTREAM_UNREACHABLE: { title: 'Serviço indisponível', retryable: true },
  UPSTREAM_ERROR: { title: 'Falha na geração', retryable: true },
  UPSTREAM_INVALID_RESPONSE: { title: 'Resposta inesperada', retryable: true }
}

interface H3ErrorBody {
  statusCode?: number
  message?: string
  data?: Partial<QrApiErrorData>
}

/** Maps a non-2xx response from /api/qr to a message for the user. */
export async function qrErrorFromResponse(response: Response): Promise<QrError> {
  const body = await response.json().catch(() => null) as H3ErrorBody | null
  const code = body?.data?.code
  if (code && code in TITLES) {
    return { ...TITLES[code], message: body?.message ?? 'Não foi possível gerar o QR Code.' }
  }
  return {
    title: `Erro ${response.status}`,
    message: 'O servidor não conseguiu gerar o QR Code. Tente novamente em instantes.',
    retryable: response.status >= 500
  }
}

export const QR_ERRORS = {
  offline: {
    title: 'Sem conexão',
    message: 'Não foi possível falar com o servidor. Verifique sua internet e tente novamente.',
    retryable: true
  },
  timeout: {
    title: 'Tempo esgotado',
    message: 'A geração demorou demais. Tente novamente.',
    retryable: true
  },
  unreadableImage: {
    title: 'Imagem inválida',
    message: 'A imagem recebida da API não pôde ser exibida. Tente outro formato ou gere novamente.',
    retryable: true
  }
} as const satisfies Record<string, QrError>
