import { useState, useRef } from 'react'
import { BeanHead } from 'beanheads'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs'
import { Badge } from '../components/ui/badge'
import { Separator } from '../components/ui/separator'
import { Download, RefreshCw, Sparkles, ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'

// Beanheads trait options based on the actual library
const beanheadsTraits = {
  accessory: ['none', 'roundGlasses', 'tinyGlasses', 'shades'],
  body: ['chest', 'breasts'],
  circleColor: ['blue'],
  clothing: ['naked', 'shirt', 'dressShirt', 'vneck', 'tankTop', 'dress'],
  clothingColor: ['white', 'blue', 'black', 'green', 'red'],
  eyebrows: ['raised', 'leftLowered', 'serious', 'angry', 'concerned'],
  eyes: ['normal', 'leftTwitch', 'happy', 'content', 'squint', 'simple', 'dizzy', 'wink', 'heart'],
  facialHair: ['none', 'none2', 'none3', 'stubble', 'mediumBeard'],
  graphic: ['none', 'redwood', 'gatsby', 'vue', 'react', 'graphQL'],
  hair: ['none', 'long', 'bun', 'short', 'pixie', 'balding', 'buzz', 'afro', 'bob'],
  hairColor: ['blonde', 'orange', 'black', 'white', 'brown', 'blue', 'pink'],
  hat: ['none', 'none2', 'none3', 'none4', 'none5', 'beanie', 'turban'],
  hatColor: ['white', 'blue', 'black', 'green', 'red'],
  lipColor: ['red', 'purple', 'pink', 'turqoise', 'green'],
  mouth: ['grin', 'sad', 'openSmile', 'lips', 'open', 'serious', 'tongue'],
  skinTone: ['light', 'yellow', 'brown', 'dark', 'red', 'black']
}

const defaultConfig = {
  accessory: 'none',
  body: 'chest',
  circleColor: 'blue',
  clothing: 'shirt',
  clothingColor: 'blue',
  eyebrows: 'angry',
  eyes: 'happy',
  faceMask: false,
  faceMaskColor: 'blue',
  facialHair: 'none',
  graphic: 'none',
  hair: 'none',
  hairColor: 'brown',
  hat: 'none',
  hatColor: 'blue',
  lashes: false,
  lipColor: 'red',
  mask: false,
  mouth: 'grin',
  skinTone: 'yellow'
}

export default function CreateNFT() {
  const [config, setConfig] = useState(defaultConfig)
  const [isGenerating, setIsGenerating] = useState(false)
  const beanHeadRef = useRef(null)

  const updateConfig = (key, value) => {
    setConfig(prev => ({
      ...prev,
      [key]: value
    }))
  }

  const randomizeCharacter = () => {
    setIsGenerating(true)
    setTimeout(() => {
      const newConfig = {
        accessory: beanheadsTraits.accessory[Math.floor(Math.random() * beanheadsTraits.accessory.length)],
        body: beanheadsTraits.body[Math.floor(Math.random() * beanheadsTraits.body.length)],
        circleColor: beanheadsTraits.circleColor[Math.floor(Math.random() * beanheadsTraits.circleColor.length)],
        clothing: beanheadsTraits.clothing[Math.floor(Math.random() * beanheadsTraits.clothing.length)],
        clothingColor: beanheadsTraits.clothingColor[Math.floor(Math.random() * beanheadsTraits.clothingColor.length)],
        eyebrows: beanheadsTraits.eyebrows[Math.floor(Math.random() * beanheadsTraits.eyebrows.length)],
        eyes: beanheadsTraits.eyes[Math.floor(Math.random() * beanheadsTraits.eyes.length)],
        faceMask: Math.random() > 0.8,
        faceMaskColor: beanheadsTraits.clothingColor[Math.floor(Math.random() * beanheadsTraits.clothingColor.length)],
        facialHair: beanheadsTraits.facialHair[Math.floor(Math.random() * beanheadsTraits.facialHair.length)],
        graphic: beanheadsTraits.graphic[Math.floor(Math.random() * beanheadsTraits.graphic.length)],
        hair: beanheadsTraits.hair[Math.floor(Math.random() * beanheadsTraits.hair.length)],
        hairColor: beanheadsTraits.hairColor[Math.floor(Math.random() * beanheadsTraits.hairColor.length)],
        hat: beanheadsTraits.hat[Math.floor(Math.random() * beanheadsTraits.hat.length)],
        hatColor: beanheadsTraits.hatColor[Math.floor(Math.random() * beanheadsTraits.hatColor.length)],
        lashes: Math.random() > 0.7,
        lipColor: beanheadsTraits.lipColor[Math.floor(Math.random() * beanheadsTraits.lipColor.length)],
        mask: Math.random() > 0.8,
        mouth: beanheadsTraits.mouth[Math.floor(Math.random() * beanheadsTraits.mouth.length)],
        skinTone: beanheadsTraits.skinTone[Math.floor(Math.random() * beanheadsTraits.skinTone.length)]
      }
      setConfig(newConfig)
      setIsGenerating(false)
    }, 500)
  }

  const exportAsSVG = () => {
    if (!beanHeadRef.current) return
    
    const svgElement = beanHeadRef.current.querySelector('svg')
    if (!svgElement) return
    
    const svgData = new XMLSerializer().serializeToString(svgElement)
    const blob = new Blob([svgData], { type: 'image/svg+xml' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `nft-character-${Date.now()}.svg`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const exportAsPNG = async () => {
    if (!beanHeadRef.current) return
    
    const svgElement = beanHeadRef.current.querySelector('svg')
    if (!svgElement) return
    
    const svgData = new XMLSerializer().serializeToString(svgElement)
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    const img = new Image()
    
    canvas.width = 400
    canvas.height = 400
    
    img.onload = () => {
      ctx?.drawImage(img, 0, 0, 400, 400)
      canvas.toBlob((blob) => {
        if (blob) {
          const url = URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.href = url
          a.download = `nft-character-${Date.now()}.png`
          document.body.appendChild(a)
          a.click()
          document.body.removeChild(a)
          URL.revokeObjectURL(url)
        }
      })
    }
    
    img.src = 'data:image/svg+xml;base64,' + btoa(svgData)
  }

  const mintNFT = () => {
    // TODO: Implement NFT minting logic
    console.log('Minting NFT with config:', config)
    alert('NFT minting will be implemented soon!')
  }

  const TraitSelector = ({ 
    traitKey, 
    options, 
    isBoolean = false 
  }) => {
    if (isBoolean) {
      return (
        <div className="space-y-2">
          <h4 className="text-sm font-medium capitalize">{traitKey}</h4>
          <div className="flex gap-2">
            <Button
              variant={config[traitKey] ? "default" : "outline"}
              size="sm"
              onClick={() => updateConfig(traitKey, true)}
              className="text-xs"
            >
              Yes
            </Button>
            <Button
              variant={!config[traitKey] ? "default" : "outline"}
              size="sm"
              onClick={() => updateConfig(traitKey, false)}
              className="text-xs"
            >
              No
            </Button>
          </div>
        </div>
      )
    }

    const optionsArray = options
    return (
      <div className="space-y-2">
        <h4 className="text-sm font-medium capitalize">{traitKey}</h4>
        <div className="flex flex-wrap gap-2">
          {optionsArray.map(option => (
            <Button
              key={option}
              variant={config[traitKey] === option ? "default" : "outline"}
              size="sm"
              onClick={() => updateConfig(traitKey, option)}
              className="text-xs"
            >
              {option}
            </Button>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <Link to="/">
            <Button variant="outline" className="mb-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </Link>
        </div>

        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Create Your NFT Character</h1>
          <p className="text-gray-600">Design your unique character and mint it as an NFT</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Character Preview */}
          <Card className="lg:sticky lg:top-4">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                Character Preview
                <div className="flex gap-2">
                  <Button onClick={randomizeCharacter} disabled={isGenerating} size="sm">
                    <RefreshCw className={`w-4 h-4 mr-2 ${isGenerating ? 'animate-spin' : ''}`} />
                    Randomize
                  </Button>
                  <Button onClick={exportAsSVG} size="sm" variant="outline">
                    <Download className="w-4 h-4 mr-2" />
                    SVG
                  </Button>
                  <Button onClick={exportAsPNG} size="sm" variant="outline">
                    <Download className="w-4 h-4 mr-2" />
                    PNG
                  </Button>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center space-y-4">
              <div 
                ref={beanHeadRef}
                className={`relative ${isGenerating ? 'animate-pulse' : ''}`}
                style={{ width: '300px', height: '300px' }}
              >
                <BeanHead {...config} />
              </div>
              
              <Button onClick={mintNFT} size="lg" className="bg-purple-600 hover:bg-purple-700 text-white">
                Mint as NFT
              </Button>
            </CardContent>
          </Card>

          {/* Customization Controls */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Sparkles className="w-5 h-5 mr-2" />
                Customize Your Character
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="basic" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="basic">Basic</TabsTrigger>
                  <TabsTrigger value="face">Face</TabsTrigger>
                  <TabsTrigger value="style">Style</TabsTrigger>
                  <TabsTrigger value="extras">Extras</TabsTrigger>
                </TabsList>

                <TabsContent value="basic" className="space-y-4">
                  <TraitSelector 
                    traitKey="body" 
                    options={beanheadsTraits.body}
                  />
                  <Separator />
                  <TraitSelector 
                    traitKey="skinTone" 
                    options={beanheadsTraits.skinTone}
                  />
                  <Separator />
                  <TraitSelector 
                    traitKey="circleColor" 
                    options={beanheadsTraits.circleColor}
                  />
                </TabsContent>

                <TabsContent value="face" className="space-y-4">
                  <TraitSelector 
                    traitKey="eyes" 
                    options={beanheadsTraits.eyes}
                  />
                  <Separator />
                  <TraitSelector 
                    traitKey="eyebrows" 
                    options={beanheadsTraits.eyebrows}
                  />
                  <Separator />
                  <TraitSelector 
                    traitKey="mouth" 
                    options={beanheadsTraits.mouth}
                  />
                  <Separator />
                  <TraitSelector 
                    traitKey="lipColor" 
                    options={beanheadsTraits.lipColor}
                  />
                  <Separator />
                  <TraitSelector 
                    traitKey="facialHair" 
                    options={beanheadsTraits.facialHair}
                  />
                  <Separator />
                  <TraitSelector 
                    traitKey="lashes" 
                    options={true}
                    isBoolean={true}
                  />
                </TabsContent>

                <TabsContent value="style" className="space-y-4">
                  <TraitSelector 
                    traitKey="hair" 
                    options={beanheadsTraits.hair}
                  />
                  <Separator />
                  <TraitSelector 
                    traitKey="hairColor" 
                    options={beanheadsTraits.hairColor}
                  />
                  <Separator />
                  <TraitSelector 
                    traitKey="clothing" 
                    options={beanheadsTraits.clothing}
                  />
                  <Separator />
                  <TraitSelector 
                    traitKey="clothingColor" 
                    options={beanheadsTraits.clothingColor}
                  />
                  <Separator />
                  <TraitSelector 
                    traitKey="graphic" 
                    options={beanheadsTraits.graphic}
                  />
                </TabsContent>

                <TabsContent value="extras" className="space-y-4">
                  <TraitSelector 
                    traitKey="hat" 
                    options={beanheadsTraits.hat}
                  />
                  <Separator />
                  <TraitSelector 
                    traitKey="hatColor" 
                    options={beanheadsTraits.hatColor}
                  />
                  <Separator />
                  <TraitSelector 
                    traitKey="accessory" 
                    options={beanheadsTraits.accessory}
                  />
                  <Separator />
                  <TraitSelector 
                    traitKey="faceMask" 
                    options={true}
                    isBoolean={true}
                  />
                  <Separator />
                  <TraitSelector 
                    traitKey="faceMaskColor" 
                    options={beanheadsTraits.clothingColor}
                  />
                  <Separator />
                  <TraitSelector 
                    traitKey="mask" 
                    options={true}
                    isBoolean={true}
                  />
                </TabsContent>
              </Tabs>

              <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                <h4 className="text-sm font-medium mb-2">Current Configuration:</h4>
                <div className="flex flex-wrap gap-1">
                  <Badge variant="secondary">Body: {config.body}</Badge>
                  <Badge variant="secondary">Skin: {config.skinTone}</Badge>
                  <Badge variant="secondary">Eyes: {config.eyes}</Badge>
                  <Badge variant="secondary">Mouth: {config.mouth}</Badge>
                  <Badge variant="secondary">Hair: {config.hair}</Badge>
                  <Badge variant="secondary">Clothing: {config.clothing}</Badge>
                  {config.hat !== 'none' && (
                    <Badge variant="secondary">Hat: {config.hat}</Badge>
                  )}
                  {config.accessory !== 'none' && (
                    <Badge variant="secondary">Accessory: {config.accessory}</Badge>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
