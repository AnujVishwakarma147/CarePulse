import test from 'node:test'
import assert from 'node:assert/strict'
import appointmentModel, { APPOINTMENT_STATUS } from '../models/appointmentModel.js'
import {
    canCancelAppointment,
    canCompleteAppointment,
    canConfirmAppointment
} from '../services/appointmentRules.js'

test('appointment state transitions reject contradictory states', () => {
    const pending = { status: APPOINTMENT_STATUS.PENDING, cancelled: false, isCompleted: false, payment: false }
    assert.equal(canConfirmAppointment(pending), true)
    assert.equal(canCompleteAppointment(pending), false)
    assert.equal(canCancelAppointment(pending), true)

    const awaitingPayment = { ...pending, status: APPOINTMENT_STATUS.AWAITING_PAYMENT }
    assert.equal(canConfirmAppointment(awaitingPayment), false)
    assert.equal(canCompleteAppointment(awaitingPayment), false)

    const confirmed = { ...pending, status: APPOINTMENT_STATUS.CONFIRMED, payment: true }
    assert.equal(canCompleteAppointment(confirmed), true)
    assert.equal(canCompleteAppointment({ ...confirmed, cancelled: true }), false)
    assert.equal(canCancelAppointment({ ...confirmed, isCompleted: true }), false)
})

test('active doctor slot has a database-level partial unique index', () => {
    const indexes = appointmentModel.schema.indexes()
    const slotIndex = indexes.find(([fields]) => fields.activeSlotKey === 1)
    assert.ok(slotIndex)
    assert.equal(slotIndex[1].unique, true)
    assert.deepEqual(slotIndex[1].partialFilterExpression, { activeSlotKey: { $type: 'string' } })
})

test('status schema accepts only state-machine values', () => {
    const statusPath = appointmentModel.schema.path('status')
    assert.deepEqual(new Set(statusPath.enumValues), new Set(Object.values(APPOINTMENT_STATUS)))
})
