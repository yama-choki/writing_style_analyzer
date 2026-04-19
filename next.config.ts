import type { NextConfig } from "next"
import path from "path"

const nextConfig: NextConfig = {
  turbopack: {
    // このプロジェクトディレクトリをルートとして明示
    root: path.resolve(__dirname),
  },
}

export default nextConfig
