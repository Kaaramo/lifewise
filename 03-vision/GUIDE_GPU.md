# Refaire les évaluations sur GPU

Les notebooks GPU reprennent les modèles, images, prompts et paramètres des protocoles existants, avec des sorties séparées. Ils nécessitent une carte NVIDIA utilisable par CUDA et un serveur Ollama capable de l'utiliser. Ils arrêtent l'exécution si PyTorch ne voit pas CUDA ou si Ollama ne signale aucune VRAM utilisée. Une utilisation partielle du GPU par Ollama reste possible : consulte `ollama ps` pour vérifier la répartition CPU/GPU.

1. Rétablir le pilote NVIDIA si nécessaire et vérifier dans un terminal :

   ```bash
   C
   python -c "import torch; print(torch.__version__, torch.version.cuda, torch.cuda.is_available())"
   ```

   `nvidia-smi` doit afficher la carte et la dernière commande doit afficher `True`. Sur cette machine, la RTX 3060 est détectée par PCI mais le pilote ne fonctionne pas actuellement. Il faut corriger le pilote avant de continuer ; une installation de bibliothèques Python seule ne suffit pas.

2. Dans l'environnement Python choisi comme noyau Jupyter, installer les dépendances manquantes :

   ```bash
   python -m pip install jupyter ipykernel pandas psutil pillow matplotlib numpy tabulate ollama ultralytics
   ```

   PyTorch doit être installé dans ce même environnement avec une version compatible CUDA. Vérifier à nouveau la commande de l'étape 1 après l'installation. Le téléchargement des dépendances et des modèles nécessite une connexion Internet et de l'espace disque.

3. Démarrer le serveur Ollama, puis télécharger les mêmes modèles :

   ```bash
   ollama pull moondream:latest
   ollama pull llava:7b
   ```

   Pendant une inférence, `ollama ps` indique si le modèle est chargé sur le GPU et si une partie reste sur le CPU. Les modèles peuvent ne pas tenir entièrement en VRAM ; noter cette répartition pour interpréter les temps. Les poids YOLO-World sont chargés depuis `models/ultralytics/yolov8s-worldv2.pt` ; Ultralytics peut les télécharger au premier lancement.

4. Ouvrir et exécuter, depuis le début, [le notebook GPU du protocole 1](code/01_exploration_gpu_protocole1.ipynb) et/ou [celui du protocole 2](code/01_exploration_gpu_protocole2.ipynb). Sélectionner le noyau de l'étape 2. Les réponses sont enregistrées au fur et à mesure dans `documents/exploration_gpu_protocole1/` et `documents/exploration_gpu_protocole2/` ; une reprise saute les réponses déjà présentes. Pour une nouvelle campagne indépendante, déplacer ou renommer le dossier de résultats précédent avant l'exécution.

5. Une fois les 120 réponses du protocole 2 produites, lancer [l'évaluation GPU](code/02_evaluation_gpu_protocole2.ipynb). Elle utilise les annotations existantes et crée les métriques et les figures dans `documents/evaluation_gpu_protocole2/`. Le notebook d'évaluation d'origine reste associé aux résultats CPU. Les annotations marquées comme étant à vérifier doivent être revues avant de tirer des conclusions définitives.

Les temps restent dépendants du chargement des modèles, des versions, de la quantification et de la part réellement exécutée sur GPU. La mesure de RAM des notebooks est celle du système et ne représente pas la VRAM ; pour Ollama, `vram_ollama_mo` indique la VRAM signalée pour le modèle chargé.
