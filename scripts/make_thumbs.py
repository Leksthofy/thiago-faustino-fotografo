#!/usr/bin/env python3
"""
Script para gerar miniaturas (120x120) a partir de fotos originais
e criar um mosáico de fundo.

Uso:
    python3 scripts/make_thumbs.py <evento_id>

Exemplo:
    python3 scripts/make_thumbs.py caminhada-mulheres
"""

import os
import sys
import json
from pathlib import Path
from PIL import Image
import argparse

# Configurações
THUMB_SIZE = (120, 120)
THUMB_QUALITY = 85
MOSAIC_COLS = 10
MOSAIC_ROWS = 8
MAX_THUMBS = 800

def get_event_paths(event_id):
    """Obter caminhos dos diretórios do evento."""
    base_dir = Path(__file__).parent.parent / 'eventos' / event_id
    fotos_dir = base_dir / 'fotos'
    thumbs_dir = base_dir / 'thumbs'
    
    return {
        'base': base_dir,
        'fotos': fotos_dir,
        'thumbs': thumbs_dir,
        'list': thumbs_dir / 'list.json',
        'mosaic': thumbs_dir / 'mosaic.jpg'
    }

def generate_thumbnails(event_id):
    """Gerar miniaturas a partir das fotos originais."""
    paths = get_event_paths(event_id)
    
    # Validar diretórios
    if not paths['fotos'].exists():
        print(f"Erro: Diretório de fotos não encontrado: {paths['fotos']}")
        return False
    
    # Criar diretório de miniaturas
    paths['thumbs'].mkdir(parents=True, exist_ok=True)
    
    # Extensões de imagem suportadas
    image_extensions = {'.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp'}
    
    # Obter lista de fotos
    photos = sorted([
        f for f in paths['fotos'].iterdir()
        if f.is_file() and f.suffix.lower() in image_extensions
    ])
    
    if not photos:
        print(f"Nenhuma foto encontrada em {paths['fotos']}")
        return False
    
    # Limitar a quantidade de miniaturas
    photos = photos[:MAX_THUMBS]
    
    print(f"Gerando {len(photos)} miniaturas...")
    
    thumb_list = []
    
    for i, photo_path in enumerate(photos):
        try:
            # Abrir imagem
            img = Image.open(photo_path)
            
            # Converter para RGB se necessário
            if img.mode in ('RGBA', 'LA', 'P'):
                rgb_img = Image.new('RGB', img.size, (255, 255, 255))
                rgb_img.paste(img, mask=img.split()[-1] if img.mode == 'RGBA' else None)
                img = rgb_img
            
            # Redimensionar mantendo proporção (crop para quadrado)
            img.thumbnail(THUMB_SIZE, Image.Resampling.LANCZOS)
            
            # Criar imagem quadrada
            thumb = Image.new('RGB', THUMB_SIZE, (128, 128, 128))
            offset = ((THUMB_SIZE[0] - img.size[0]) // 2,
                     (THUMB_SIZE[1] - img.size[1]) // 2)
            thumb.paste(img, offset)
            
            # Salvar miniatura
            thumb_filename = f"{photo_path.stem}_thumb.jpg"
            thumb_path = paths['thumbs'] / thumb_filename
            thumb.save(thumb_path, 'JPEG', quality=THUMB_QUALITY, optimize=True)
            
            # Adicionar à lista
            thumb_list.append({
                'file': photo_path.name,
                'thumb': f'/eventos/{event_id}/thumbs/{thumb_filename}',
                'original': f'/eventos/{event_id}/fotos/{photo_path.name}'
            })
            
            if (i + 1) % 10 == 0:
                print(f"  Processadas {i + 1}/{len(photos)} fotos...")
        
        except Exception as e:
            print(f"Erro ao processar {photo_path}: {e}")
            continue
    
    # Salvar lista de miniaturas
    with open(paths['list'], 'w', encoding='utf-8') as f:
        json.dump(thumb_list, f, indent=2, ensure_ascii=False)
    
    print(f"✓ {len(thumb_list)} miniaturas geradas")
    return thumb_list

def generate_mosaic(event_id, thumb_list):
    """Gerar mosáico de fundo com as miniaturas."""
    paths = get_event_paths(event_id)
    
    if not thumb_list:
        print("Nenhuma miniatura disponível para criar mosáico")
        return False
    
    print(f"Gerando mosáico ({MOSAIC_COLS}x{MOSAIC_ROWS})...")
    
    # Calcular dimensões do mosáico
    mosaic_width = MOSAIC_COLS * THUMB_SIZE[0]
    mosaic_height = MOSAIC_ROWS * THUMB_SIZE[1]
    
    # Criar imagem do mosáico
    mosaic = Image.new('RGB', (mosaic_width, mosaic_height), (0, 0, 0))
    
    # Preencher mosáico com miniaturas
    thumb_index = 0
    for row in range(MOSAIC_ROWS):
        for col in range(MOSAIC_COLS):
            if thumb_index >= len(thumb_list):
                thumb_index = 0  # Reciclar se necessário
            
            thumb_info = thumb_list[thumb_index]
            thumb_path = paths['thumbs'] / Path(thumb_info['thumb']).name
            
            try:
                thumb_img = Image.open(thumb_path)
                x = col * THUMB_SIZE[0]
                y = row * THUMB_SIZE[1]
                mosaic.paste(thumb_img, (x, y))
            except Exception as e:
                print(f"Erro ao adicionar miniatura ao mosáico: {e}")
            
            thumb_index += 1
    
    # Salvar mosáico
    mosaic.save(paths['mosaic'], 'JPEG', quality=80, optimize=True)
    print(f"✓ Mosáico salvo: {paths['mosaic']}")
    
    return True

def main():
    parser = argparse.ArgumentParser(
        description='Gerar miniaturas e mosáico para um evento'
    )
    parser.add_argument('event_id', help='ID do evento')
    parser.add_argument('--skip-mosaic', action='store_true',
                       help='Pular geração do mosáico')
    
    args = parser.parse_args()
    
    print(f"Processando evento: {args.event_id}")
    print()
    
    # Gerar miniaturas
    thumb_list = generate_thumbnails(args.event_id)
    
    if not thumb_list:
        print("Erro: Nenhuma miniatura foi gerada")
        return 1
    
    # Gerar mosáico
    if not args.skip_mosaic:
        print()
        if not generate_mosaic(args.event_id, thumb_list):
            print("Erro ao gerar mosáico")
            return 1
    
    print()
    print("✓ Processamento concluído com sucesso!")
    return 0

if __name__ == '__main__':
    sys.exit(main())
