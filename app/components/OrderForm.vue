<template>
  <div class="bg-gray-900 rounded-lg p-4">
    <div class="flex gap-2 mb-4">
      <button
        @click="orderType = 'buy'"
        :class="[
          'flex-1 py-2 rounded font-semibold transition',
          orderType === 'buy' ? 'bg-green-600 text-white' : 'bg-gray-800 text-gray-400'
        ]"
      >
        Купить
      </button>
      <button
        @click="orderType = 'sell'"
        :class="[
          'flex-1 py-2 rounded font-semibold transition',
          orderType === 'sell' ? 'bg-red-600 text-white' : 'bg-gray-800 text-gray-400'
        ]"
      >
        Продать
      </button>
    </div>

    <form @submit.prevent="handleSubmit" class="space-y-4">
      <div>
        <label class="block text-sm text-gray-400 mb-1">Цена</label>
        <input
          v-model.number="price"
          type="number"
          step="0.01"
          required
          class="w-full bg-gray-800 text-white rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="0.00"
        />
      </div>

      <div>
        <label class="block text-sm text-gray-400 mb-1">Количество</label>
        <input
          v-model.number="amount"
          type="number"
          step="0.0001"
          required
          class="w-full bg-gray-800 text-white rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="0.0000"
        />
      </div>

      <div class="text-sm text-gray-400">
        Сумма: <span class="text-white font-semibold">{{ total.toFixed(2) }}</span>
      </div>

      <button
        type="submit"
        :disabled="loading"
        :class="[
          'w-full py-3 rounded font-semibold transition',
          orderType === 'buy' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700',
          loading ? 'opacity-50 cursor-not-allowed' : ''
        ]"
      >
        {{ loading ? 'Обработка...' : orderType === 'buy' ? 'Купить' : 'Продать' }}
      </button>

      <div v-if="message" :class="['text-sm text-center', message.type === 'success' ? 'text-green-400' : 'text-red-400']">
        {{ message.text }}
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

const emit = defineEmits<{
  submit: [{ type: 'buy' | 'sell'; price: number; amount: number }]
}>()

const orderType = ref<'buy' | 'sell'>('buy')
const price = ref(0)
const amount = ref(0)
const loading = ref(false)
const message = ref<{ text: string; type: 'success' | 'error' } | null>(null)

const total = computed(() => price.value * amount.value)

const handleSubmit = async () => {
  loading.value = true
  message.value = null

  try {
    emit('submit', {
      type: orderType.value,
      price: price.value,
      amount: amount.value,
    })
    
    message.value = { text: 'Ордер успешно создан', type: 'success' }
    price.value = 0
    amount.value = 0
    
    setTimeout(() => {
      message.value = null
    }, 3000)
  } catch (e) {
    message.value = { text: 'Ошибка создания ордера', type: 'error' }
  } finally {
    loading.value = false
  }
}
</script>
