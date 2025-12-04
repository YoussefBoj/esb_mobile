import os
import json

def extract_code_from_folder(root_path, output_file='extracted_code.txt', max_chars=51000):
    """
    Extract code from all files in a folder structure and save to text files.
    If the output exceeds max_chars, it splits into multiple files.
    """
    
    code_extensions = {
        '.js', '.jsx', '.py', '.json', '.env', '.css', '.html', 
        '.md', '.txt', '.gitignore', '.example'
    }
    
    exclude_dirs = {'dev-dist', 'node_modules', '.git', 'dist', 'build', '__pycache__', 'rag_venv', '.venv'}
    exclude_files = {
        'package-lock.json', '.DS_Store', 'extract_code.py', 'project_structure.txt',
        'rag_requirements.txt', 'requirements.txt', 'structure.py', 
        '.gitignore', 'GatedFusion_test_predictions.json', 
        'training_histories.json', 'training_histories_kaggle.json', 
        'lstm_training_histories.json', 'kaggle_session_tracking.json', 
        'fraud_cases_database.json', 'elliptic_id2idx.json', 
        'UltraDeepSAGE_L8_H352_history.json', 'HybridGNN_L4_H320_history.json', 
        'DeepSAGE_L7_H400_history.json', 'DeepSAGE_L6_H384_history.json',
        'extracted_code.txt', 'Debug.css', 'App.css', 'manifest.json'
    }
    
    sensitive_files = {'.env', 'firebase-adminsdk'}
    special_files = {'Dockerfile', 'docker-compose.yml'}
    extracted_files = []
    
    print(f"Scanning directory: {root_path}")
    print("=" * 80)
    
    for dirpath, dirnames, filenames in os.walk(root_path):
        dirnames[:] = [d for d in dirnames if d not in exclude_dirs]
        rel_dir = os.path.relpath(dirpath, root_path)
        
        for filename in filenames:
            if filename in exclude_files:
                continue
            
            _, ext = os.path.splitext(filename)
            
            if ext in code_extensions or filename in special_files or filename in ['.gitignore', '.env.example']:
                file_path = os.path.join(dirpath, filename)
                rel_path = os.path.join(rel_dir, filename).replace('\\', '/')
                is_sensitive = any(sens in filename for sens in sensitive_files)
                
                try:
                    with open(file_path, 'r', encoding='utf-8') as f:
                        content = f.read()
                    
                    extracted_files.append({
                        'path': rel_path,
                        'content': content if not is_sensitive else '[SENSITIVE - CONTENT HIDDEN]',
                        'is_sensitive': is_sensitive,
                        'size': len(content)
                    })
                    
                    print(f"✓ Extracted: {rel_path}")
                except Exception as e:
                    print(f"✗ Error reading {rel_path}: {str(e)}")
    
    # Sort files
    extracted_files.sort(key=lambda x: x['path'])
    
    print("\n" + "=" * 80)
    print("Writing split output files...")
    
    part_index = 1
    char_count = 0
    buffer = []
    
    def write_part(index, content):
        filename = f"{os.path.splitext(output_file)[0]}_{index}.txt"
        with open(filename, 'w', encoding='utf-8') as f:
            f.write("=" * 80 + "\n")
            f.write(f"CODE EXTRACTION FROM: {root_path}\n")
            f.write(f"Part: {index}\n")
            f.write("=" * 80 + "\n\n")
            f.write(''.join(content))
        print(f"✓ Saved {filename}")
    
    for file_info in extracted_files:
        file_text = []
        file_text.append("\n" + "=" * 80 + "\n")
        file_text.append(f"FILE: {file_info['path']}\n")
        file_text.append("=" * 80 + "\n")
        
        if file_info['is_sensitive']:
            file_text.append("[SENSITIVE FILE - CONTENT NOT DISPLAYED]\n")
        else:
            file_text.append(file_info['content'])
            if not file_info['content'].endswith('\n'):
                file_text.append('\n')
        
        file_text.append("\n")
        
        chunk = ''.join(file_text)
        if char_count + len(chunk) > max_chars:
            write_part(part_index, buffer)
            buffer = []
            char_count = 0
            part_index += 1
        
        buffer.append(chunk)
        char_count += len(chunk)
    
    # Write remaining buffer
    if buffer:
        write_part(part_index, buffer)
    
    total_size = sum(f['size'] for f in extracted_files)
    print("\nExtraction complete!")
    print(f"Total files: {len(extracted_files)}")
    print(f"Total size: {total_size:,} characters")
    print(f"Total parts created: {part_index}")


def create_project_structure(root_path, output_file='project_structure.txt'):
    """
    Create a visual tree structure of the project.
    """
    exclude_dirs = {'node_modules', '.git', 'dist', 'build', '__pycache__', 'rag_venv', '.venv'}
    tree_lines = []
    
    def add_tree_line(path, prefix="", is_last=True):
        name = os.path.basename(path)
        connector = "└── " if is_last else "├── "
        tree_lines.append(prefix + connector + name)
        
        if os.path.isdir(path):
            items = sorted(os.listdir(path))
            items = [item for item in items if item not in exclude_dirs]
            for i, item in enumerate(items):
                item_path = os.path.join(path, item)
                is_last_item = (i == len(items) - 1)
                extension = "    " if is_last else "│   "
                add_tree_line(item_path, prefix + extension, is_last_item)
    
    tree_lines.append(os.path.basename(root_path) + "/")
    items = sorted(os.listdir(root_path))
    items = [item for item in items if item not in exclude_dirs]
    
    for i, item in enumerate(items):
        item_path = os.path.join(root_path, item)
        is_last = (i == len(items) - 1)
        add_tree_line(item_path, "", is_last)
    
    with open(output_file, 'w', encoding='utf-8') as f:
        f.write("PROJECT STRUCTURE\n")
        f.write("=" * 80 + "\n\n")
        f.write('\n'.join(tree_lines))
    
    print(f"✓ Project structure saved to: {output_file}")


if __name__ == "__main__":
    project_path = r"C:\Users\youss\Downloads\Pcb_mobile\health-monitor"
    
    print("CODE EXTRACTOR")
    print("=" * 80)
    print()
    
    if not os.path.exists(project_path):
        print(f"Error: Path does not exist: {project_path}")
    else:
        create_project_structure(project_path, 'project_structure.txt')
        print()
        extract_code_from_folder(project_path, 'extracted_code.txt', max_chars=51000)
        print("\n" + "=" * 80)
        print("DONE! Check these files:")
        print("  - extracted_code_1.txt, extracted_code_2.txt, ...")
        print("  - project_structure.txt")
        print("=" * 80)
