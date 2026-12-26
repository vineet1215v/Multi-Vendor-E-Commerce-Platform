export function normalizeApiError(error) {
  if (!error) {
    return { message: 'Something went wrong. Please try again.', status: 500, errors: [] }
  }

  if (error.response) {
    const { status, data } = error.response
    return {
      status,
      message:
        data?.message ||
        (status === 401
          ? 'Your session has expired. Please sign in again.'
          : status === 403
          ? 'You do not have permission to perform this action.'
          : status === 404
          ? 'Requested resource was not found.'
          : 'Request failed. Please try again.'),
      errors: Array.isArray(data?.errors) ? data.errors : [],
    }
  }

  if (error.request) {
    console.error('[API Network Error]', {
      url: `${error.config?.baseURL || ''}${error.config?.url || ''}`,
      code: error.code,
      message: error.message,
    })
    const code = error.code ? ` (${error.code})` : ''
    return {
      status: 0,
      message:
        `Unable to reach the server${code}. Please check your connection and tap Retry.`,
      errors: [],
    }
  }

  return {
    status: error.status || 500,
    message: error.message || 'Unexpected error occurred.',
    errors: Array.isArray(error.errors) ? error.errors : [],
  }
}
