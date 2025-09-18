import React, { useState, useEffect, useRef } from 'react';
import {
  Plus,
  Trash2,
  Image as ImageIcon,
  Video,
  Camera,
  Palette,
  Download,
  Save,
  Eye,
  ArrowLeft,
  Copy,
  Heart,
  Star,
  Music,
  Type,
  Layers,
  X
} from 'lucide-react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import {
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { toast } from 'react-hot-toast';

// Sortable Item Component
interface SortableItemProps {
  item: MoodboardItem;
  isSelected: boolean;
  onSelect: () => void;
}

const SortableItem: React.FC<SortableItemProps> = ({ item, isSelected, onSelect }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    left: item.position.x,
    top: item.position.y,
    width: item.size.width,
    height: item.size.height,
    rotate: `${item.style?.rotation || 0}deg`,
    opacity: item.style?.opacity || 1,
    borderRadius: item.style?.borderRadius || 0,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`absolute cursor-move ${
        isSelected ? 'ring-2 ring-pink-400' : ''
      }`}
      onClick={onSelect}
    >
      {item.type === 'image' && (
        <img
          src={item.content}
          alt="Moodboard item"
          className="w-full h-full object-cover rounded"
          style={{ borderRadius: item.style?.borderRadius || 0 }}
        />
      )}
      
      {item.type === 'text' && (
        <div className="w-full h-full flex items-center justify-center p-2">
          <span className="text-gray-900 text-center">{item.content}</span>
        </div>
      )}
      
      {item.type === 'color' && (
        <div 
          className="w-full h-full rounded"
          style={{ 
            backgroundColor: item.content,
            borderRadius: item.style?.borderRadius || 0 
          }}
        />
      )}
    </div>
  );
};

interface MoodboardItem {
  id: string;
  type: 'image' | 'video' | 'text' | 'color' | 'music';
  content: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
  style?: {
    borderRadius?: number;
    opacity?: number;
    filter?: string;
    rotation?: number;
  };
  metadata?: {
    title?: string;
    description?: string;
    tags?: string[];
  };
}

interface StoryboardScene {
  id: string;
  title: string;
  description: string;
  duration: number;
  items: MoodboardItem[];
  transition?: 'fade' | 'slide' | 'zoom' | 'cut';
  mood?: 'romantic' | 'dramatic' | 'joyful' | 'elegant' | 'cinematic';
}

interface MoodboardProject {
  id: string;
  name: string;
  type: 'moodboard' | 'storyboard';
  scenes: StoryboardScene[];
  settings: {
    aspectRatio: '16:9' | '9:16' | '1:1' | '4:3';
    theme: 'romantic' | 'modern' | 'vintage' | 'elegant';
    colorPalette: string[];
  };
  createdAt: Date;
  updatedAt: Date;
}

const MoodboardBuilder: React.FC = () => {
  const [projects, setProjects] = useState<MoodboardProject[]>([]);
  const [currentProject, setCurrentProject] = useState<MoodboardProject | null>(null);
  const [selectedScene, setSelectedScene] = useState<StoryboardScene | null>(null);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [showAssetLibrary, setShowAssetLibrary] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [mode, setMode] = useState<'moodboard' | 'storyboard'>('moodboard');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);

  // Drag and drop sensors
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (active.id !== over?.id && selectedScene) {
      const oldIndex = selectedScene.items.findIndex(item => item.id === active.id);
      const newIndex = selectedScene.items.findIndex(item => item.id === over?.id);
      
      const reorderedItems = arrayMove(selectedScene.items, oldIndex, newIndex);
      
      const updatedScene = {
        ...selectedScene,
        items: reorderedItems
      };
      
      updateScene(updatedScene);
    }
    
    setActiveId(null);
  };

  // Asset categories for the library
  const assetCategories = [
    { id: 'wedding-photos', name: 'Wedding Photos', icon: <Camera className="w-5 h-5" /> },
    { id: 'venues', name: 'Venues', icon: <ImageIcon className="w-5 h-5" /> },
    { id: 'decorations', name: 'Decorations', icon: <Star className="w-5 h-5" /> },
    { id: 'flowers', name: 'Flowers', icon: <Heart className="w-5 h-5" /> },
    { id: 'fashion', name: 'Fashion', icon: <Palette className="w-5 h-5" /> },
    { id: 'music', name: 'Music', icon: <Music className="w-5 h-5" /> },
  ];

  const colorPalettes = {
    romantic: ['#F8BBD9', '#F48FB1', '#F06292', '#E91E63', '#C2185B'],
    elegant: ['#E8EAF6', '#C5CAE9', '#9FA8DA', '#7986CB', '#5C6BC0'],
    vintage: ['#FFF3E0', '#FFE0B2', '#FFCC80', '#FFB74D', '#FFA726'],
    modern: ['#F3E5F5', '#E1BEE7', '#CE93D8', '#BA68C8', '#AB47BC'],
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = () => {
    // Load projects from localStorage or API
    const savedProjects = localStorage.getItem('moodboard-projects');
    if (savedProjects) {
      setProjects(JSON.parse(savedProjects));
    }
  };

  const saveProject = (project: MoodboardProject) => {
    const updatedProjects = projects.map(p => 
      p.id === project.id ? { ...project, updatedAt: new Date() } : p
    );
    setProjects(updatedProjects);
    localStorage.setItem('moodboard-projects', JSON.stringify(updatedProjects));
    toast.success('Project saved!');
  };

  const createNewProject = () => {
    const newProject: MoodboardProject = {
      id: Date.now().toString(),
      name: `${mode === 'moodboard' ? 'Moodboard' : 'Storyboard'} ${projects.length + 1}`,
      type: mode,
      scenes: [{
        id: 'scene-1',
        title: 'Scene 1',
        description: '',
        duration: 5,
        items: [],
        mood: 'romantic'
      }],
      settings: {
        aspectRatio: '16:9',
        theme: 'romantic',
        colorPalette: colorPalettes.romantic
      },
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    setProjects([...projects, newProject]);
    setCurrentProject(newProject);
    setSelectedScene(newProject.scenes[0]);
  };

  const addScene = () => {
    if (!currentProject) return;
    
    const newScene: StoryboardScene = {
      id: `scene-${currentProject.scenes.length + 1}`,
      title: `Scene ${currentProject.scenes.length + 1}`,
      description: '',
      duration: 5,
      items: [],
      mood: 'romantic'
    };
    
    const updatedProject = {
      ...currentProject,
      scenes: [...currentProject.scenes, newScene]
    };
    
    setCurrentProject(updatedProject);
    setSelectedScene(newScene);
  };

  const addItem = (type: MoodboardItem['type'], content: string) => {
    if (!selectedScene) return;
    
    const newItem: MoodboardItem = {
      id: Date.now().toString(),
      type,
      content,
      position: { x: 100, y: 100 },
      size: { width: 200, height: 150 },
      style: {
        borderRadius: 8,
        opacity: 1,
        rotation: 0
      },
      metadata: {
        title: '',
        description: '',
        tags: []
      }
    };
    
    const updatedScene = {
      ...selectedScene,
      items: [...selectedScene.items, newItem]
    };
    
    updateScene(updatedScene);
  };

  const updateScene = (updatedScene: StoryboardScene) => {
    if (!currentProject) return;
    
    const updatedProject = {
      ...currentProject,
      scenes: currentProject.scenes.map(scene => 
        scene.id === updatedScene.id ? updatedScene : scene
      )
    };
    
    setCurrentProject(updatedProject);
    setSelectedScene(updatedScene);
  };

  const deleteItem = (itemId: string) => {
    if (!selectedScene) return;
    
    const updatedScene = {
      ...selectedScene,
      items: selectedScene.items.filter(item => item.id !== itemId)
    };
    
    updateScene(updatedScene);
    setSelectedItems(selectedItems.filter(id => id !== itemId));
  };

  const duplicateItem = (itemId: string) => {
    if (!selectedScene) return;
    
    const item = selectedScene.items.find(i => i.id === itemId);
    if (!item) return;
    
    const duplicatedItem: MoodboardItem = {
      ...item,
      id: Date.now().toString(),
      position: { x: item.position.x + 20, y: item.position.y + 20 }
    };
    
    const updatedScene = {
      ...selectedScene,
      items: [...selectedScene.items, duplicatedItem]
    };
    
    updateScene(updatedScene);
  };

  const exportMoodboard = async () => {
    if (!currentProject || !canvasRef.current) return;
    
    try {
      // Create canvas export
      const canvas = canvasRef.current;
      const dataURL = canvas.toDataURL('image/png');
      
      // Create download link
      const link = document.createElement('a');
      link.download = `${currentProject.name}.png`;
      link.href = dataURL;
      link.click();
      
      toast.success('Moodboard exported!');
    } catch (error) {
      toast.error('Failed to export moodboard');
    }
  };

  const generateVideo = async () => {
    if (!currentProject) return;
    
    try {
      // Convert storyboard to video generation request
      const videoRequest = {
        projectId: currentProject.id,
        scenes: currentProject.scenes.map(scene => ({
          duration: scene.duration,
          mood: scene.mood,
          items: scene.items,
          transition: scene.transition
        })),
        settings: currentProject.settings
      };
      
      // Call video generation API
      const response = await fetch('/videos/generate-from-storyboard', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(videoRequest)
      });
      
      if (response.ok) {
        toast.success('Video generation started! Check your videos page.');
      } else {
        toast.error('Failed to generate video');
      }
    } catch (error) {
      toast.error('Failed to generate video');
    }
  };

  if (!currentProject) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-6xl mx-auto">
          <div className="bg-white/40 backdrop-blur-sm rounded-xl shadow-sm border border-white/20 overflow-hidden">
            {/* Header */}
            <div className="bg-white/60 backdrop-blur-sm border-b border-white/30">
              <div className="px-6 py-8 text-center">
                <h1 className="text-3xl font-bold text-gray-800 mb-4">
                  Moodboard & Storyboard Builder
                </h1>
                <p className="text-gray-600 max-w-2xl mx-auto">
                  Visualize your wedding vision with our intuitive moodboard and storyboard tools. 
                  Create mood boards for inspiration or detailed storyboards for video planning.
                </p>
              </div>
            </div>

            {/* Content */}
            <div className="p-8 space-y-8 bg-pink-50/60 backdrop-blur-sm">
              {/* Mode Selection */}
              <div className="flex justify-center">
                <div className="bg-white/60 backdrop-blur-sm rounded-lg p-1 shadow-sm border border-white/30">
                  <button
                    onClick={() => setMode('moodboard')}
                    className={`px-6 py-3 rounded-xl font-medium transition-all duration-300 hover:scale-105 ${
                      mode === 'moodboard'
                        ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-lg shadow-pink-500/25'
                        : 'text-gray-600 hover:text-pink-600 hover:bg-gradient-to-r hover:from-rose-50 hover:to-pink-50'
                    }`}
                  >
                    <Palette className="w-5 h-5 inline mr-2" />
                    Moodboard
                  </button>
                  <button
                    onClick={() => setMode('storyboard')}
                    className={`px-6 py-3 rounded-xl font-medium transition-all duration-300 hover:scale-105 ${
                      mode === 'storyboard'
                        ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-lg shadow-pink-500/25'
                        : 'text-gray-600 hover:text-pink-600 hover:bg-gradient-to-r hover:from-rose-50 hover:to-pink-50'
                    }`}
                  >
                    <Video className="w-5 h-5 inline mr-2" />
                    Storyboard
                  </button>
                </div>
              </div>
              
              {/* Create New Project */}
              <div className="text-center">
                <button
                  onClick={createNewProject}
                  className="bg-gradient-to-r from-pink-500 to-rose-500 text-white px-8 py-4 rounded-xl hover:scale-105 transition-all duration-300 inline-flex items-center text-lg font-medium shadow-lg shadow-pink-500/25 hover:shadow-xl hover:shadow-pink-500/30"
                >
                  <Plus className="w-6 h-6 mr-2" />
                  Create New {mode === 'moodboard' ? 'Moodboard' : 'Storyboard'}
                </button>
              </div>
              
              {/* Existing Projects */}
              {projects.length > 0 && (
                <div>
                  <h2 className="text-xl font-semibold text-gray-800 mb-6 text-center">Your Projects</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {projects.map(project => (
                      <div
                        key={project.id}
                        className="bg-white/60 backdrop-blur-sm rounded-lg shadow-sm border border-white/30 hover:shadow-md hover:bg-white/70 transition-all cursor-pointer"
                        onClick={() => {
                          setCurrentProject(project);
                          setSelectedScene(project.scenes[0]);
                        }}
                      >
                        <div className="aspect-video bg-gradient-to-br from-pink-100 to-purple-100 rounded-t-lg flex items-center justify-center">
                          {project.type === 'moodboard' ? (
                            <Palette className="w-12 h-12 text-pink-400" />
                          ) : (
                            <Video className="w-12 h-12 text-purple-400" />
                          )}
                        </div>
                        <div className="p-4">
                          <h3 className="font-semibold text-gray-900">{project.name}</h3>
                          <p className="text-sm text-gray-500 capitalize">{project.type}</p>
                          <p className="text-xs text-gray-400 mt-2">
                            {project.scenes.length} scene{project.scenes.length !== 1 ? 's' : ''}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-full mx-auto">
        <div className="bg-white/40 backdrop-blur-sm rounded-xl shadow-sm border border-white/20 overflow-hidden">
          {/* Header */}
          <div className="bg-white/60 backdrop-blur-sm border-b border-white/30">
            <div className="px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <button
                    onClick={() => setCurrentProject(null)}
                    className="text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <div>
                    <h1 className="text-xl font-semibold text-gray-800">{currentProject.name}</h1>
                    <p className="text-sm text-gray-500 capitalize">{currentProject.type}</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => setIsPreviewMode(!isPreviewMode)}
                    className="flex items-center px-3 py-2 text-gray-600 hover:text-pink-600 border border-white/30 rounded-lg hover:bg-white/60 hover:scale-105 transition-all duration-300 shadow-sm"
                  >
                    <Eye className="w-4 h-4 mr-2" />
                    {isPreviewMode ? 'Edit' : 'Preview'}
                  </button>
                  
                  <button
                    onClick={() => saveProject(currentProject)}
                    className="flex items-center px-3 py-2 text-gray-600 hover:text-pink-600 border border-white/30 rounded-lg hover:bg-white/60 hover:scale-105 transition-all duration-300 shadow-sm"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    Save
                  </button>
                  
                  <button
                    onClick={exportMoodboard}
                    className="flex items-center px-3 py-2 text-gray-600 hover:text-pink-600 border border-white/30 rounded-lg hover:bg-white/60 hover:scale-105 transition-all duration-300 shadow-sm"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Export
                  </button>
                  
                  {currentProject.type === 'storyboard' && (
                    <button
                      onClick={generateVideo}
                      className="flex items-center px-4 py-2 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-lg hover:scale-105 transition-all duration-300 shadow-lg shadow-pink-500/25 hover:shadow-xl hover:shadow-pink-500/30"
                    >
                      <Video className="w-4 h-4 mr-2" />
                      Generate Video
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
          
          {/* Content Area */}
          <div className="flex h-[calc(100vh-140px)]">
            {/* Sidebar */}
            {!isPreviewMode && (
              <div className="w-80 bg-white/60 backdrop-blur-sm border-r border-white/30 flex flex-col">
                {/* Scenes */}
                <div className="p-4 border-b border-white/30">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="font-medium text-gray-800">Scenes</h2>
                    {currentProject.type === 'storyboard' && (
                      <button
                        onClick={addScene}
                        className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {currentProject.scenes.map((scene, index) => (
                      <div
                        key={scene.id}
                        className={`p-3 rounded-lg cursor-pointer transition-all duration-300 hover:scale-[1.02] ${
                          selectedScene?.id === scene.id
                            ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-lg shadow-pink-500/25'
                            : 'bg-white/40 hover:bg-white/60 border border-white/30'
                        }`}
                        onClick={() => setSelectedScene(scene)}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-sm">{scene.title}</span>
                          <span className={`text-xs ${selectedScene?.id === scene.id ? 'text-white/80' : 'text-gray-500'}`}>
                            {scene.duration}s
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                
                {/* Asset Library */}
                <div className="flex-1 overflow-y-auto">
                  <div className="p-4">
                    <h2 className="font-medium text-gray-800 mb-3">Asset Library</h2>
                    
                    <div className="grid grid-cols-2 gap-2 mb-4">
                      {assetCategories.map(category => (
                        <button
                          key={category.id}
                          className="p-3 text-left border border-white/30 rounded-lg hover:bg-white/60 hover:scale-105 transition-all duration-300 bg-white/40"
                          onClick={() => setShowAssetLibrary(true)}
                        >
                          <div className="flex items-center space-x-2">
                            {category.icon}
                            <span className="text-sm font-medium">{category.name}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                    
                    {/* Quick Add Tools */}
                    <div className="space-y-2">
                      <button
                        onClick={() => addItem('text', 'Add your text here')}
                        className="w-full p-3 text-left border border-white/30 rounded-lg hover:bg-white/60 hover:scale-105 transition-all duration-300 flex items-center bg-white/40"
                      >
                        <Type className="w-4 h-4 mr-2" />
                        Add Text
                      </button>
                      
                      <button
                        onClick={() => setShowColorPicker(true)}
                        className="w-full p-3 text-left border border-white/30 rounded-lg hover:bg-white/60 hover:scale-105 transition-all duration-300 flex items-center bg-white/40"
                      >
                        <Palette className="w-4 h-4 mr-2" />
                        Add Color
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {/* Main Canvas */}
            <div className="flex-1 flex flex-col bg-white/20">
              {/* Canvas Toolbar */}
              {!isPreviewMode && selectedScene && (
                <div className="bg-white/50 border-b border-white/30 px-4 py-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <input
                        type="text"
                        value={selectedScene.title}
                        onChange={(e) => updateScene({ ...selectedScene, title: e.target.value })}
                        className="font-medium text-gray-800 bg-white/60 border border-white/30 rounded-lg px-3 py-1 focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                      />
                      
                      {currentProject.type === 'storyboard' && (
                        <div className="flex items-center space-x-2">
                          <span className="text-sm text-gray-600">Duration:</span>
                          <input
                            type="number"
                            value={selectedScene.duration}
                            onChange={(e) => updateScene({ ...selectedScene, duration: parseInt(e.target.value) })}
                            className="w-16 px-2 py-1 text-sm border border-white/30 rounded-lg bg-white/60 focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                            min="1"
                            max="30"
                          />
                          <span className="text-sm text-gray-600">seconds</span>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      {selectedItems.length > 0 && (
                        <>
                          <button
                            onClick={() => selectedItems.forEach(duplicateItem)}
                            className="p-2 text-gray-600 hover:text-gray-900 border border-white/30 rounded-lg hover:bg-white/60 transition-all"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                          
                          <button
                            onClick={() => selectedItems.forEach(deleteItem)}
                            className="p-2 text-red-600 hover:text-red-700 border border-white/30 rounded-lg hover:bg-red-50 transition-all"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              )}
              
              {/* Canvas Area */}
              <div className="flex-1 bg-gray-100 p-8 overflow-auto">
                <div className="max-w-5xl mx-auto">
                  <div 
                    className="relative bg-white rounded-lg shadow-lg overflow-hidden"
                    style={{ aspectRatio: currentProject.settings.aspectRatio.replace(':', '/') }}
                  >
                    <canvas
                      ref={canvasRef}
                      className="absolute inset-0 w-full h-full"
                    />
                    
                    {/* Render Scene Items with Drag and Drop */}
                    <DndContext
                      sensors={sensors}
                      collisionDetection={closestCenter}
                      onDragStart={handleDragStart}
                      onDragEnd={handleDragEnd}
                    >
                      <SortableContext
                        items={selectedScene?.items.map(item => item.id) || []}
                        strategy={verticalListSortingStrategy}
                      >
                        {selectedScene?.items.map(item => (
                          <SortableItem
                            key={item.id}
                            item={item}
                            isSelected={selectedItems.includes(item.id)}
                            onSelect={() => {
                              if (selectedItems.includes(item.id)) {
                                setSelectedItems(selectedItems.filter(id => id !== item.id));
                              } else {
                                setSelectedItems([...selectedItems, item.id]);
                              }
                            }}
                          />
                        ))}
                      </SortableContext>
                      
                      <DragOverlay>
                        {activeId ? (
                          <div className="opacity-50">
                            {/* Render dragging item preview */}
                          </div>
                        ) : null}
                      </DragOverlay>
                    </DndContext>
                    
                    {/* Empty State */}
                    {selectedScene && selectedScene.items.length === 0 && (
                      <div className="absolute inset-0 flex items-center justify-center text-gray-400">
                        <div className="text-center">
                          <Layers className="w-16 h-16 mx-auto mb-4" />
                          <p className="text-lg font-medium">Your canvas is empty</p>
                          <p className="text-sm">Add images, text, or colors from the asset library</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Asset Library Modal */}
      {showAssetLibrary && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[80vh] overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-900">Asset Library</h2>
                <button
                  onClick={() => setShowAssetLibrary(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>
            
            <div className="p-6">
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {/* Sample Wedding Images */}
                {[
                  'https://images.unsplash.com/photo-1519741497674-611481863552?w=300',
                  'https://images.unsplash.com/photo-1465495976277-4387d4b0e4a6?w=300',
                  'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=300',
                  'https://images.unsplash.com/photo-1520854221256-17451cc331bf?w=300',
                  'https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=300',
                  'https://images.unsplash.com/photo-1606216794074-735e91aa2c92?w=300',
                  'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?w=300',
                  'https://images.unsplash.com/photo-1469371670807-013ccf25f16a?w=300',
                ].map((imageUrl, index) => (
                  <div
                    key={index}
                    className="aspect-square bg-gray-200 rounded-lg overflow-hidden cursor-pointer hover:shadow-md transition-shadow"
                    onClick={() => {
                      addItem('image', imageUrl);
                      setShowAssetLibrary(false);
                    }}
                  >
                    <img
                      src={imageUrl}
                      alt={`Wedding asset ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
              
              <div className="mt-6 text-center">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const url = URL.createObjectURL(file);
                      addItem('image', url);
                      setShowAssetLibrary(false);
                    }
                  }}
                  className="hidden"
                  id="image-upload"
                />
                <label
                  htmlFor="image-upload"
                  className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-xl hover:scale-105 transition-all duration-300 cursor-pointer shadow-lg shadow-pink-500/25 hover:shadow-xl hover:shadow-pink-500/30"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Upload Your Image
                </label>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Color Picker Modal */}
      {showColorPicker && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-900">Choose Color</h2>
                <button
                  onClick={() => setShowColorPicker(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>
            
            <div className="p-6">
              {/* Color Palettes */}
              <div className="space-y-4">
                {Object.entries(colorPalettes).map(([theme, colors]) => (
                  <div key={theme}>
                    <h3 className="text-sm font-medium text-gray-700 mb-2 capitalize">{theme}</h3>
                    <div className="flex space-x-2">
                      {colors.map((color, index) => (
                        <button
                          key={index}
                          className="w-12 h-12 rounded-lg border-2 border-gray-200 hover:border-gray-300 transition-colors"
                          style={{ backgroundColor: color }}
                          onClick={() => {
                            addItem('color', color);
                            setShowColorPicker(false);
                          }}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Custom Color Input */}
              <div className="mt-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Custom Color
                </label>
                <div className="flex space-x-2">
                  <input
                    type="color"
                    className="w-12 h-10 border border-gray-300 rounded cursor-pointer"
                    onChange={(e) => {
                      addItem('color', e.target.value);
                      setShowColorPicker(false);
                    }}
                  />
                  <input
                    type="text"
                    placeholder="#FF5733"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        const value = (e.target as HTMLInputElement).value;
                        if (value.match(/^#[0-9A-F]{6}$/i)) {
                          addItem('color', value);
                          setShowColorPicker(false);
                        }
                      }
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MoodboardBuilder;
