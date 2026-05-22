import { createFileRoute } from '@tanstack/react-router'
import FlappyBird from '../components/FlappyBird'

export const Route = createFileRoute('/')({
  component: Home,
})

function Home() {
  return <FlappyBird />
}
