const STORAGE_KEY = 'uconnect-class-resources'

const loadAll = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return {}
    const parsed = JSON.parse(stored)
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

const saveAll = (payload) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
}

export const loadClassResources = (classId) => {
  const store = loadAll()
  const key = String(classId)
  const items = store[key]
  return Array.isArray(items) ? items : []
}

export const saveClassResources = (classId, resources) => {
  const store = loadAll()
  const key = String(classId)
  store[key] = resources
  saveAll(store)
}

export const addResourceToClasses = (classIds, resource) => {
  const store = loadAll()
  classIds.forEach((id) => {
    const key = String(id)
    const items = Array.isArray(store[key]) ? store[key] : []
    store[key] = [resource, ...items]
  })
  saveAll(store)
}
