import { defineStore } from 'pinia'
import { getTasks, createTask, updateTask, deleteTask } from '../services/api'

export const useTaskStore = defineStore('task', {
  state: () => ({
    tasks: [],
    error: null,
    backendAvailable: true,
    loading: false
  }),
  actions: {
    async fetchTasks() {
      this.loading = true
      try {
        const res = await getTasks()
        this.tasks = res.data || []
        this.error = null
        this.backendAvailable = true
      } catch (error) {
        console.error('Failed to fetch tasks:', error)
        this.error = 'Unable to contact backend. Please start the Spring Boot server.'
        this.backendAvailable = false
      } finally {
        this.loading = false
      }
    },
    async addTask(task) {
      if (!this.backendAvailable) {
        this.error = 'Backend unavailable. Cannot create a task right now.'
        return
      }

      this.loading = true
      try {
        const res = await createTask(task)
        this.tasks.push(res.data)
        this.error = null
      } catch (error) {
        console.error('Failed to create task:', error)
        this.error = 'Failed to create task. Check backend connection.'
        this.backendAvailable = false
      } finally {
        this.loading = false
      }
    },
    async updateTask(id, task) {
      if (!this.backendAvailable) {
        this.error = 'Backend unavailable. Cannot update task right now.'
        return
      }

      this.loading = true
      try {
        const res = await updateTask(id, task)
        const index = this.tasks.findIndex((item) => item.id === id)
        if (index !== -1) {
          this.tasks[index] = res.data
        }
        this.error = null
      } catch (error) {
        console.error('Failed to update task:', error)
        this.error = 'Failed to update task. Check backend connection.'
        this.backendAvailable = false
      } finally {
        this.loading = false
      }
    },
    async removeTask(id) {
      if (!this.backendAvailable) {
        this.error = 'Backend unavailable. Cannot delete task right now.'
        return
      }

      this.loading = true
      try {
        await deleteTask(id)
        this.tasks = this.tasks.filter((item) => item.id !== id)
        this.error = null
      } catch (error) {
        console.error('Failed to delete task:', error)
        this.error = 'Failed to delete task. Check backend connection.'
        this.backendAvailable = false
      } finally {
        this.loading = false
      }
    }
  }
})
