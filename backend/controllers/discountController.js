import {
  getAllDiscounts,
  getDiscountById,
  addDiscount,
  updateDiscount,
  deleteDiscount,
} from '../services/discountService.js'

export async function getDiscounts(req, res) {
  try {
    const data = await getAllDiscounts()
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function getDiscount(req, res) {
  try {
    const data = await getDiscountById(req.params.id)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function createDiscount(req, res) {
  try {
    const data = await addDiscount(req.body)
    res.status(201).json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function editDiscount(req, res) {
  try {
    const data = await updateDiscount(req.params.id, req.body)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function removeDiscount(req, res) {
  try {
    await deleteDiscount(req.params.id)
    res.status(204).send()
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}
