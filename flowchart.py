from graphviz import Digraph

def generate_flowchart(output_file='flowchart.png'):
    dot = Digraph(comment='Privacy Attack Detection Flowchart', format='png')
    
    # Define nodes
    dot.node('A', 'User Uploads Dataset')
    dot.node('B', 'Click "Detect Privacy Attacks" Button')
    dot.node('C', 'Send Data to Backend API (/api/detect)')
    dot.node('D', 'Backend: Convert JSON to DataFrame')
    dot.node('E', 'Backend: Preprocess Data')
    dot.node('F', 'ML Anomaly Detection\n(IsolationForest)')
    dot.node('G', 'Rule-based Checks\n(HIPAA, Rare Conditions, Temporal Patterns)')
    dot.node('H', 'Combine ML & Rule-based Results')
    dot.node('I', 'Generate Detection Results\nwith Explanations')
    dot.node('J', 'Return Results as JSON')
    dot.node('K', 'Frontend: Display Results in Table')
    dot.node('L', 'Frontend: Display Flowchart & Explanation')
    
    # Define edges
    dot.edge('A', 'B')
    dot.edge('B', 'C')
    dot.edge('C', 'D')
    dot.edge('D', 'E')
    dot.edge('E', 'F')
    dot.edge('E', 'G')
    dot.edge('F', 'H')
    dot.edge('G', 'H')
    dot.edge('H', 'I')
    dot.edge('I', 'J')
    dot.edge('J', 'K')
    dot.edge('K', 'L')
    
    # Render and save the flowchart as a PNG file
    dot.render(filename='flowchart', cleanup=True)
    print(f"Flowchart saved as {output_file}")

if __name__ == "__main__":
    generate_flowchart()
