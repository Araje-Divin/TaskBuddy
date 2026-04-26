<template>
  <div class="app">
    <header>
      <h1>TaskBuddy</h1>
      <p>Connects to Spring Boot API at <code>http://localhost:8080/api/tasks</code></p>
    </header>

    <section class="task-form">
      <div v-if="!store.backendAvailable" class="offline-message">
        Backend is unavailable. Please start the Spring Boot server at <code>http://localhost:8080</code>.
      </div>
      <input v-model="title" placeholder="Title" :disabled="!store.backendAvailable" />
      <input v-model="description" placeholder="Description" :disabled="!store.backendAvailable" />
      <div class="field-row">
        <select v-model="priority" :disabled="!store.backendAvailable">
          <option value="LOW">LOW</option>
          <option value="MEDIUM">MEDIUM</option>
          <option value="HIGH">HIGH</option>
        </select>
        <select v-model="status" :disabled="!store.backendAvailable">
          <option value="TODO">TODO</option>
          <option value="IN_PROGRESS">IN_PROGRESS</option>
          <option value="DONE">DONE</option>
        </select>
      </div>
      <button @click="addTask" :disabled="isCreateDisabled">Create Task</button>
      <button class="secondary" @click="store.fetchTasks" :disabled="store.loading || !store.backendAvailable">Refresh Tasks</button>
    </section>

    <section class="task-list">
      <div v-if="store.error" class="error-message">
        {{ store.error }}
      </div>
      <div v-if="!tasks.length && !store.error && store.backendAvailable" class="empty-state">
        No tasks yet. Create one to test the API.
      </div>
      <div v-for="task in tasks" :key="task.id" class="task-card">
        <div class="task-title">{{ task.title }}</div>
        <p>{{ task.description }}</p>
        <small>{{ task.priority }} · {{ task.status }}</small>
        <div class="card-actions">
          <button class="secondary" @click="startEdit(task)" :disabled="!store.backendAvailable">Edit</button>
          <button class="danger" @click="deleteTask(task.id)" :disabled="!store.backendAvailable">Delete</button>
        </div>
      </div>
    </section>

    <section v-if="editingTask" class="edit-panel">
      <h2>Edit Task</h2>
      <input v-model="title" placeholder="Title" />
      <input v-model="description" placeholder="Description" />
      <div class="field-row">
        <select v-model="priority">
          <option value="LOW">LOW</option>
          <option value="MEDIUM">MEDIUM</option>
          <option value="HIGH">HIGH</option>
        </select>
        <select v-model="status">
          <option value="TODO">TODO</option>
          <option value="IN_PROGRESS">IN_PROGRESS</option>
          <option value="DONE">DONE</option>
        </select>
      </div>
      <div class="edit-actions">
        <button @click="updateTask" :disabled="!title.trim() || !store.backendAvailable">Save Changes</button>
        <button class="secondary" @click="cancelEdit">Cancel</button>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, ref, onMounted } from 'vue'
import { useTaskStore } from './stores/taskStore'

const store = useTaskStore()
const title = ref('')
const description = ref('')
const priority = ref('LOW')
const status = ref('TODO')
const editingTask = ref(null)

const tasks = computed(() => store.tasks)
const isCreateDisabled = computed(() => !title.value.trim() || !store.backendAvailable || store.loading)

onMounted(() => {
  store.fetchTasks()
})

const addTask = async () => {
  if (!title.value.trim() || !store.backendAvailable) return
  await store.addTask({
    title: title.value,
    description: description.value,
    priority: priority.value,
    status: status.value
  })
  resetForm()
}

const deleteTask = async (id) => {
  await store.removeTask(id)
}

const startEdit = (task) => {
  editingTask.value = task
  title.value = task.title
  description.value = task.description
  priority.value = task.priority
  status.value = task.status
}

const updateTask = async () => {
  if (!editingTask.value || !title.value.trim() || !store.backendAvailable) return
  await store.updateTask(editingTask.value.id, {
    title: title.value,
    description: description.value,
    priority: priority.value,
    status: status.value
  })
  resetForm()
  editingTask.value = null
}

const cancelEdit = () => {
  resetForm()
  editingTask.value = null
}

const resetForm = () => {
  title.value = ''
  description.value = ''
  priority.value = 'LOW'
  status.value = 'TODO'
}
</script>

<style>
body {
  margin: 0;
  font-family: Inter, system-ui, sans-serif;
}

.app {
  max-width: 760px;
  margin: 0 auto;
  padding: 2rem;
}

header {
  margin-bottom: 1.5rem;
}

.task-form,
.edit-panel {
  display: grid;
  gap: 0.75rem;
  margin-bottom: 1.5rem;
}

input,
select,
button {
  width: 100%;
  padding: 0.9rem 1rem;
  border: 1px solid #d6d6d6;
  border-radius: 8px;
  font-size: 1rem;
}

.field-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
}

button {
  background: #4f46e5;
  color: #fff;
  border: none;
  cursor: pointer;
}

button.secondary {
  background: #6b7280;
}

button.danger {
  background: #dc2626;
}

button:disabled {
  background: #a5b4fc;
  cursor: not-allowed;
}

.offline-message {
  color: #b91c1c;
  background: #fee2e2;
  border: 1px solid #fecaca;
  border-radius: 8px;
  padding: 1rem;
  margin-bottom: 1rem;
}

.task-card {
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 1rem;
  margin-bottom: 0.75rem;
}

.card-actions {
  margin-top: 0.75rem;
  display: flex;
  gap: 0.5rem;
}

.task-title {
  font-weight: 700;
  margin-bottom: 0.25rem;
}

.empty-state {
  color: #6b7280;
}
.error-message {
  color: #dc2626;
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 8px;
  padding: 1rem;
  margin-bottom: 1rem;
}
</style>
