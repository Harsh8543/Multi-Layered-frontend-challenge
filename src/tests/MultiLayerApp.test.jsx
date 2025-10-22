import { render, screen, fireEvent } from '@testing-library/react'
import MultiLayerApp from '../MultiLayerApp'
import config from '../data/config.json'

test('renders root layer title', () => {
  render(<MultiLayerApp config={config} />)
  expect(screen.getByText('Water Cycle')).toBeInTheDocument()
})
